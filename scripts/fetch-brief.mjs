import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  FEEDS,
  fetchFeed,
  summarizeItem,
  classifyCategoryDetailed,
  effectiveCategory,
  isSelectableEntry,
  relevanceScore,
  rankEntries,
  dedupeFeedItems,
  dedupeEntries,
  canonicalUrl,
  normalizeTitle,
  limitEntriesPerDay,
  selectDiverseDayItems,
  buildDailySummaryPrompt,
  buildDailySummaryRepairPrompt,
  finalizeDailySummary,
  extendDailySummary,
  summaryIsGrounded,
  hasExcessiveCopiedSpan,
  cleanEntryTitle,
  summaryDatesFor,
  extractAiText,
  AI_MODEL,
  AI_REQUEST_OPTIONS,
  DAILY_SUMMARY_SENTENCES,
  BRIEF_SUMMARY_MAX_SENTENCES,
  BRIEF_SUMMARY_MAX_CHARS,
  BRIEF_SUMMARY_MAX_TOKENS,
  SYSTEM_PROMPT,
  berlinToday,
} from '../src/lib/brief-core.mjs';

const ROOT = process.cwd();
const OUT_SRC = path.join(ROOT, 'src/data/brief.json');
const OUT_DATA = path.join(ROOT, 'data/brief.json');
const SUMMARY_FILE = path.join(ROOT, 'data/brief/daily-summaries.json');

const MAX_ITEMS = Number(process.env.BRIEF_MAX_ITEMS || 64);
const MAX_PER_FEED = Number(process.env.BRIEF_MAX_PER_FEED || 25);
const MAX_AGE_DAYS = Number(process.env.BRIEF_MAX_AGE_DAYS || 7);
const MAX_PER_DAY = Number(process.env.BRIEF_MAX_PER_DAY || 8);

const aiStats = { calls: 0, ok: 0, failed: 0, firstError: '' };

function aiKeyState(env = process.env) {
  return {
    account: !!env.CLOUDFLARE_ACCOUNT_ID,
    token: !!(env.CLOUDFLARE_API_TOKEN || env.CF_AI_TOKEN),
    tokenSource: env.CLOUDFLARE_API_TOKEN ? 'CLOUDFLARE_API_TOKEN' : (env.CF_AI_TOKEN ? 'CF_AI_TOKEN' : ''),
  };
}

function hasWorkersAiRest(env = process.env) {
  const keys = aiKeyState(env);
  return keys.account && keys.token;
}

// Meldet nur, ob die Secrets gesetzt sind, niemals ihre Werte.
function logAiConfig(env = process.env) {
  const keys = aiKeyState(env);
  console.log(
    `[fetch-brief] Workers AI: Modell ${AI_MODEL}; CLOUDFLARE_ACCOUNT_ID vorhanden: ${keys.account ? 'ja' : 'nein'}; ` +
    `API-Token vorhanden: ${keys.token ? `ja (${keys.tokenSource})` : 'nein'}`
  );
  return keys;
}

function warnAiFailure(message) {
  console.warn(`[fetch-brief] WARNUNG: ${message}`);
  if (process.env.GITHUB_ACTIONS === 'true') {
    const oneLine = String(message).replace(/\r?\n/g, ' ').slice(0, 900);
    console.warn(`::warning title=Workers AI fehlgeschlagen::${oneLine}`);
  }
}

function describeWorkersAiError(status, bodyText) {
  let detail = String(bodyText || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  try {
    const json = JSON.parse(bodyText);
    const errors = Array.isArray(json?.errors) ? json.errors : [];
    const parts = errors.map((e) => [e?.code, e?.message].filter(Boolean).join(' ')).filter(Boolean);
    if (parts.length) detail = parts.join('; ');
  } catch {
    // Rohantwort behalten
  }
  const hints = [];
  if (status === 410 || /deprecated|5028|no such model|model[^.]*not found/i.test(detail)) {
    hints.push('Das Modell existiert nicht mehr oder wurde abgeschaltet. Bitte AI_MODEL prüfen (https://developers.cloudflare.com/workers-ai/models/).');
  } else if (status === 401 || status === 403) {
    hints.push('Account-ID/API-Token prüfen (Workers-AI-Berechtigung).');
  } else if (status === 429) {
    hints.push('Rate-Limit erreicht. Bitte später erneut versuchen.');
  }
  return `HTTP ${status} (Modell ${AI_MODEL}): ${detail || 'ohne Fehlermeldung'}${hints.length ? `. ${hints.join(' ')}` : ''}`;
}

// Workers AI über die Cloudflare-REST-API (GitHub Actions hat kein AI-Binding).
const AI_TIMEOUT_MS = 30000;
const AI_RETRIES = 2;

async function runWorkersAiRest(system, user, { maxTokens = BRIEF_SUMMARY_MAX_TOKENS, temperature = 0.1 } = {}, env = process.env) {
  const accountId = env.CLOUDFLARE_ACCOUNT_ID;
  const token = env.CLOUDFLARE_API_TOKEN || env.CF_AI_TOKEN;
  if (!accountId || !token) return null;
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${AI_MODEL}`;
  aiStats.calls++;
  let lastError = null;
  for (let attempt = 0; attempt <= AI_RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user }
          ],
          temperature,
          max_tokens: maxTokens,
          ...AI_REQUEST_OPTIONS,
        }),
        signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      });
      const bodyText = await res.text();
      if (!res.ok) {
        const err = new Error(describeWorkersAiError(res.status, bodyText));
        err.retryable = res.status === 408 || res.status === 429 || res.status >= 500;
        throw err;
      }
      let json;
      try { json = JSON.parse(bodyText); } catch { throw new Error(`Workers AI REST: ungültige JSON-Antwort (HTTP ${res.status}, Modell ${AI_MODEL})`); }
      const text = extractAiText(json?.result ?? json);
      if (!text) throw new Error(`Workers AI REST: leere Antwort (HTTP ${res.status}, Modell ${AI_MODEL})`);
      aiStats.ok++;
      return text;
    } catch (e) {
      lastError = e;
      // Netzwerkfehler, Timeouts und 429/5xx sind vorübergehend; 4xx wie
      // ungültige Zugangsdaten oder ein abgeschaltetes Modell nicht.
      const retryable = e?.retryable !== false;
      if (attempt >= AI_RETRIES || !retryable) {
        aiStats.failed++;
        if (!aiStats.firstError) aiStats.firstError = e?.message || String(e);
        throw e;
      }
      console.warn(`[fetch-brief] Workers AI: ${e?.message || e}. Neuer Versuch (${attempt + 1}/${AI_RETRIES})`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function summarizeWithRestFallback(item, feed, env = process.env) {
  if (!hasWorkersAiRest(env)) return summarizeItem(item, feed, {});
  // summarizeItem prüft Quellbindung und Kopier-Schutz und fordert bei Bedarf
  // über dieselbe Bindung eine Nacharbeit an. Jeder Aufruf geht an die REST-API.
  const aiBinding = {
    run: async (_model, options = {}) => {
      const messages = Array.isArray(options.messages) ? options.messages : [];
      const system = messages.find((m) => m?.role === 'system')?.content || SYSTEM_PROMPT;
      const user = messages.find((m) => m?.role === 'user')?.content || '';
      const text = await runWorkersAiRest(
        system,
        user,
        {
          maxTokens: options.max_tokens || BRIEF_SUMMARY_MAX_TOKENS,
          temperature: typeof options.temperature === 'number' ? options.temperature : 0.1,
        },
        env
      );
      return { response: text };
    },
  };
  try {
    return await summarizeItem(item, feed, { AI: aiBinding, AI_MODE: 'workers-ai-rest' });
  } catch (e) {
    console.warn('[fetch-brief] Workers AI REST fehlgeschlagen:', e?.message || e);
    return summarizeItem(item, feed, {});
  }
}

// 5-Satz-Zusammenfassung ausschließlich aus den Meldungen des Tages.
async function generateDailySummaryRest(items, env = process.env) {
  if (!items.length) return null;
  const date = items[0]?.date || '';
  if (!hasWorkersAiRest(env)) {
    console.log(`[fetch-brief] Tageszusammenfassung ${date}: kein Workers-AI-Key, deshalb werden Top-Titel statt KI verwendet.`);
    return finalizeDailySummary('', items);
  }
  const { system, user } = buildDailySummaryPrompt(items);
  let summary;
  try {
    const text = await runWorkersAiRest(system, user, { maxTokens: 480, temperature: 0.1 }, env);
    summary = finalizeDailySummary(text, items);
  } catch (e) {
    warnAiFailure(`Tageszusammenfassung ${date} fehlgeschlagen: ${e?.message || e}`);
    return finalizeDailySummary('', items);
  }

  // Wenn die strenge Prüfung Sätze verworfen hat, einmal gezielt die noch
  // fehlenden Sätze nachfordern; bereits akzeptierte Sätze bleiben erhalten.
  const initialSentences = Array.isArray(summary.sentences) ? summary.sentences.length : 0;
  if (initialSentences < DAILY_SUMMARY_SENTENCES) {
    const missing = DAILY_SUMMARY_SENTENCES - initialSentences;
    const repairPrompt = buildDailySummaryRepairPrompt(items, {
      kept: summary.sentences || [],
      dropped: summary.dropped || [],
      missing,
    });
    try {
      const repairText = await runWorkersAiRest(repairPrompt.system, repairPrompt.user, { maxTokens: 480, temperature: 0.1 }, env);
      summary = extendDailySummary(summary, repairText, items);
    } catch (e) {
      warnAiFailure(`Tageszusammenfassung ${date}: Nacharbeit fehlgeschlagen: ${e?.message || e}`);
    }
  }

  for (const d of summary.dropped || []) {
    console.warn(`[fetch-brief] Tageszusammenfassung ${date}: Satz verworfen (${d.reason}): ${d.sentence}`);
  }
  if (!summary.ai) {
    warnAiFailure(`Tageszusammenfassung ${date}: KI-Antwort enthielt keinen gültigen Satz (Modell ${AI_MODEL}).`);
  } else if ((summary.sentences || []).length < DAILY_SUMMARY_SENTENCES) {
    console.warn(`[fetch-brief] Tageszusammenfassung ${date}: nur ${summary.sentences.length}/${DAILY_SUMMARY_SENTENCES} belegte Sätze nach Prüfung und Nacharbeit.`);
  }
  return summary;
}

// Ohne Workers-AI-Zugang vorhandene Kurzfassungen derselben Meldung behalten,
// statt sie bei einer Neuerzeugung durch bloße Titel zu ersetzen.
export function findPreviousEntry(entry, previousByKey) {
  if (!entry || !previousByKey) return null;
  const urlKey = canonicalUrl(entry.link || entry.sources?.[0]?.url || '');
  const titleKey = normalizeTitle(cleanEntryTitle(entry.title || ''));
  return (urlKey && previousByKey.get(urlKey)) || (titleKey && previousByKey.get(titleKey)) || null;
}

export function isAiEntry(entry) {
  return !!entry && (entry.aiDraft === true || /^workers-ai/.test(String(entry.aiMode || '')));
}

// Prüft, dass eine zuvor gespeicherte KI-Zusammenfassung für die aktuelle
// Meldung (Titel, Beschreibung, Quellen) weiterhin gültig ist.
export function previousSummaryStillValid(item, prev) {
  if (!item || !prev) return false;
  const title = cleanEntryTitle(item.title || '');
  const summary = String(prev.summary || '').trim();
  if (!summary || normalizeTitle(summary) === normalizeTitle(title)) return false;
  if (summary.length > BRIEF_SUMMARY_MAX_CHARS) return false;
  const sentenceCount = summary.split(/(?<=[.!?])\s+/).filter(Boolean).length;
  if (sentenceCount > BRIEF_SUMMARY_MAX_SENTENCES) return false;
  const sourceText = `${title}. ${item.description || ''}`.replace(/\s+/g, ' ').trim();
  if (!sourceText) return false;
  if (!summaryIsGrounded(summary, sourceText).ok) return false;
  if (hasExcessiveCopiedSpan(summary, sourceText)) return false;
  return true;
}

export function reusePreviousSummary(entry, previousByKey, { requireAi = false, item = null } = {}) {
  if (!entry || entry.aiDraft) return entry;
  const prev = findPreviousEntry(entry, previousByKey);
  if (!prev) return entry;
  const summary = String(prev.summary || '').trim();
  if (!summary || normalizeTitle(summary) === normalizeTitle(cleanEntryTitle(entry.title || ''))) return entry;
  if (requireAi && !isAiEntry(prev)) return entry;
  if (item && requireAi && !previousSummaryStillValid(item, prev)) return entry;
  const tags = new Set(entry.tags || []);
  for (const tag of prev.tags || []) if (tag === 'KI-Entwurf') tags.add(tag);
  return {
    ...entry,
    summary,
    status: prev.status || entry.status,
    aiMode: prev.aiMode || entry.aiMode,
    aiDraft: isAiEntry(prev),
    tags: [...tags],
  };
}

function previousSummaryMap(entries) {
  const map = new Map();
  for (const entry of entries || []) {
    if (!entry || !entry.summary) continue;
    const urlKey = canonicalUrl(entry.sources?.[0]?.url || '');
    const titleKey = normalizeTitle(cleanEntryTitle(entry.title || ''));
    if (urlKey && !map.has(urlKey)) map.set(urlKey, entry);
    if (titleKey && !map.has(titleKey)) map.set(titleKey, entry);
  }
  return map;
}

function normalizeExistingEntry(e) {
  const out = { ...e };
  // Datumspräfixe im Titel gehören nicht in den Anzeigetitel.
  out.title = cleanEntryTitle(out.title || '');
  const aiUsed = /^workers-ai/.test(String(out.aiMode || ''));
  out.aiDraft = !!aiUsed;
  if (!aiUsed) {
    out.status = out.status && !String(out.status).includes('KI-Entwurf') ? out.status : 'Quellenbasiert (Auszug)';
    out.tags = (out.tags || []).filter((t) => t !== 'KI-Entwurf');
    if (typeof out.why === 'string' && out.why.includes('KI-Entwurf')) {
      out.why = 'Offizielle Parlamentsquelle. Zusammenfassung ist ein Auszug aus der Originalmeldung.';
    }
  }
  if (!out.what && out.summary) out.what = out.summary;
  if (!out.category) out.category = 'meldung';
  return out;
}

function selectBalancedKleineAnfragen(items, maxPerDay = 3) {
  const byDay = new Map();
  for (const it of items) {
    const day = it.date || '';
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(it);
  }
  const selected = [];
  for (const [, arr] of byDay.entries()) {
    const byFaction = new Map();
    for (const it of arr) {
      const f = it.faction || 'Unbekannt';
      if (!byFaction.has(f)) byFaction.set(f, []);
      byFaction.get(f).push(it);
    }
    const factions = [...byFaction.keys()].sort((a, b) => a.localeCompare(b, 'de'));
    const pick = [];
    while (pick.length < maxPerDay && factions.some((f) => (byFaction.get(f) || []).length)) {
      for (const f of factions) {
        const q = byFaction.get(f);
        if (!q || !q.length) continue;
        pick.push(q.shift());
        if (pick.length >= maxPerDay) break;
      }
    }
    selected.push(...pick);
  }
  return selected;
}

function latestDateOf(items) {
  const dates = items.map((i) => i.date).filter(Boolean).sort();
  return dates[dates.length - 1] || berlinToday();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE_RE.test(value)) return false;
  return !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());
}

export function filterFreshItems(items, maxAgeDays = MAX_AGE_DAYS, referenceDate = '') {
  if (!items.length) return items;
  // Globale Altersgrenze: Bezug ist das übergeordnete Referenzdatum (Standard:
  // heute), nicht der neueste Eintrag einzelner Feeds. So verfallen alte
  // Einträge langsamer Feeds, die noch keine neuen Meldungen liefern.
  // Ungültige Referenzdaten werden verworfen, damit die Datumsberechnung
  // keinen ungültigen Grenzwert und damit einen leeren Filter erzeugt.
  const newest = latestDateOf(items);
  const latest = isValidIsoDate(referenceDate)
    ? referenceDate
    : isValidIsoDate(newest)
      ? newest
      : berlinToday();
  const ageDays = Number.isFinite(maxAgeDays) ? Math.max(0, maxAgeDays) : MAX_AGE_DAYS;
  const cutoff = new Date(`${latest}T00:00:00Z`);
  cutoff.setUTCDate(cutoff.getUTCDate() - ageDays);
  const cutoffIso = cutoff.toISOString().slice(0, 10);
  const kept = items.filter((i) => !i.date || i.date >= cutoffIso);
  const dropped = items.length - kept.length;
  if (dropped > 0) console.log(`[fetch-brief] ${dropped} ältere Meldung(en) vor ${cutoffIso} übersprungen`);
  return kept;
}

export async function buildBrief({ env = process.env, existing = null, today = berlinToday() } = {}) {
  let previous = existing;
  if (!previous) {
    try { previous = JSON.parse(await fs.readFile(OUT_SRC, 'utf8')); } catch { previous = []; }
  }
  const previousList = Array.isArray(previous) ? previous : (Array.isArray(previous?.items) ? previous.items : []);
  const manual = previousList.filter((e) => !e.auto).map(normalizeExistingEntry);
  const previousByKey = previousSummaryMap(previousList);

  const rawItems = [];
  const feedErrors = [];
  for (const feed of FEEDS) {
    try {
      const { items } = await fetchFeed(feed, { today });
      const sorted = items.slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, MAX_PER_FEED);
      for (const item of sorted) {
        if (!item.link || !item.title) continue;
        rawItems.push({ ...item, feed });
      }
      console.log(`[fetch-brief] ok ${feed.sourceLabel}: ${items.length} Einträge`);
    } catch (e) {
      feedErrors.push({ url: feed.url, error: e?.message || String(e) });
      console.error(`[fetch-brief] FEHLER ${feed.url}: ${e?.message || e}`);
    }
  }
  // Globale Altersgrenze statt relativer Filterung pro Feed: alte Einträge
  // langsamer Quellen verfallen auch dann, wenn andere Feeds neue Meldungen liefern.
  const freshRawItems = filterFreshItems(rawItems, MAX_AGE_DAYS, today);
  if (!freshRawItems.length) {
    const reason = rawItems.length
      ? `alle ${rawItems.length} Einträge liegen älter als ${MAX_AGE_DAYS} Tage vor ${today}`
      : 'keine';
    console.warn(`[fetch-brief] ${reason} - bestehende Daten bleiben erhalten.`);
    return { merged: previousList.map(normalizeExistingEntry), autoCount: 0, manualCount: manual.length, rejected: 0, dailySummaries: [], feedErrors, noNewItems: true };
  }

  // Deduplizieren und Relevanz bewerten. Erst danach KI einsetzen.
  const unique = dedupeFeedItems(freshRawItems);
  const provisional = unique.map((it) => ({ ...it, category: classifyCategoryDetailed(it.title, it.description || '').category }));
  // Neueste Tage zuerst auswählen: Sonst verdrängen ältere, formal höher
  // bewertete Meldungen (z. B. Gesetze vom Vortag) die Meldungen des heutigen
  // Tages aus dem festen KI-Budget.
  const rankedProvisional = rankEntries(provisional);
  const datesDesc = [...new Set(rankedProvisional.map((it) => it.date || ''))]
    .sort((a, b) => String(b).localeCompare(String(a)));
  const toSummarize = [];
  for (const day of datesDesc) {
    if (toSummarize.length >= MAX_ITEMS) break;
    const dayItems = rankedProvisional.filter((it) => (it.date || '') === day && isSelectableEntry(it));
    const nonKA = dayItems.filter((it) => effectiveCategory(it) !== 'kleine-anfrage');
    const ka = selectBalancedKleineAnfragen(dayItems.filter((it) => effectiveCategory(it) === 'kleine-anfrage'), 3);
    const room = Math.min(MAX_PER_DAY, MAX_ITEMS - toSummarize.length);
    toSummarize.push(...selectDiverseDayItems([...nonKA, ...ka], room));
  }

  const summarized = [];
  let rejected = 0;
  for (const item of toSummarize) {
    // Vor dem API-Aufruf: gültige KI-Zusammenfassung aus dem bisherigen
    // Datenbestand wiederverwenden, statt sie erneut anzufordern.
    const prev = findPreviousEntry(item, previousByKey);
    const prevUsable = prev ? isAiEntry(prev) && previousSummaryStillValid(item, prev) : false;
    if (prevUsable) {
      const baseResult = await summarizeItem(item, item.feed, {});
      if (baseResult.ok) {
        const reused = reusePreviousSummary(baseResult.entry, previousByKey, { requireAi: true, item });
        if (reused !== baseResult.entry) {
          summarized.push(reused);
          continue;
        }
      }
    }
    const result = await summarizeWithRestFallback(item, item.feed, env);
    if (result.ok) {
      if (result.aiRejectReason) console.warn(`[fetch-brief] KI-Kurzfassung verworfen (${item.title}): ${result.aiRejectReason}`);
      const prevForReuse = findPreviousEntry(result.entry, previousByKey);
      const requireAiReuse = prevForReuse ? isAiEntry(prevForReuse) : false;
      summarized.push(reusePreviousSummary(result.entry, previousByKey, {
        requireAi: requireAiReuse,
        item: requireAiReuse ? item : null,
      }));
    } else {
      rejected++;
      console.warn(`[fetch-brief] Verworfen: ${item.title || item.link} (${result.reason})`);
    }
  }

  const nonKA = summarized.filter((e) => effectiveCategory(e) !== 'kleine-anfrage');
  const ka = selectBalancedKleineAnfragen(summarized.filter((e) => effectiveCategory(e) === 'kleine-anfrage'), 3);
  const selected = dedupeEntries(limitEntriesPerDay([...nonKA, ...ka], MAX_PER_DAY)).slice(0, MAX_ITEMS);

  // Tageszusammenfassung ausschließlich aus den Meldungen eines Tages.
  // Neben dem automatisch gewählten Tag kann ein Tag erzwungen werden
  // (BRIEF_SUMMARY_DATE="today" oder YYYY-MM-DD, z. B. bei manuellem Lauf).
  const dailySummaries = [];
  for (const date of summaryDatesFor(selected, env.BRIEF_SUMMARY_DATE)) {
    const dayItems = selected.filter((e) => e.date === date);
    if (!dayItems.length) {
      console.log(`[fetch-brief] Tageszusammenfassung ${date}: keine Meldungen. Die vorhandene Zusammenfassung bleibt unverändert.`);
      continue;
    }
    const summary = await generateDailySummaryRest(dayItems, env);
    if (summary) dailySummaries.push({ date, summary });
  }

  const merged = [...selected, ...manual]
    .map(normalizeExistingEntry)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || relevanceScore(b) - relevanceScore(a));

  // Gekürzte Slugs können kollidieren (z. B. zwei Artikel unter demselben URL-Pfad).
  // Statt einen Eintrag zu verlieren, wird die ID mit einem stabilen Hash unterschieden.
  const usedIds = new Set();
  for (const entry of merged) {
    if (usedIds.has(entry.id)) {
      const key = entry.sources?.[0]?.url || entry.title || '';
      const suffix = crypto.createHash('sha1').update(String(key)).digest('hex').slice(0, 8);
      let candidate = `${entry.id}-${suffix}`;
      let n = 2;
      while (usedIds.has(candidate)) candidate = `${entry.id}-${suffix}-${n++}`;
      console.log(`[fetch-brief] doppelte ID aufgelöst: ${entry.id} -> ${candidate}`);
      entry.id = candidate;
    }
    usedIds.add(entry.id);
  }

  return {
    merged,
    autoCount: selected.length,
    manualCount: manual.length,
    rejected,
    dailySummaries,
    feedErrors,
  };
}

let atomicWriteSeq = 0;
// Atomar schreiben: erst eine Temp-Datei im selben Verzeichnis vollständig
// schreiben, dann per rename ersetzen. Nachgelagerte Schritte wie Storage und
// Build lesen so nie eine halb geschriebene JSON-Datei.
export async function writeTextAtomic(file, content) {
  const dir = path.dirname(file);
  await fs.mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.${Date.now()}.${atomicWriteSeq++}.tmp`);
  try {
    await fs.writeFile(tmp, content, 'utf8');
    await fs.rename(tmp, file);
  } catch (e) {
    try { await fs.rm(tmp, { force: true }); } catch { /* Temp-Datei aufräumen ist Best-Effort. */ }
    throw e;
  }
}

async function writeDailySummary(date, summary) {
  await fs.mkdir(path.dirname(SUMMARY_FILE), { recursive: true });
  const data = {
    meta: {
      updatedAt: null,
      rule: 'KI-Tageszusammenfassung ausschließlich aus den Meldungen des Tages, nach Wichtigkeit (Top-Meldung zuerst). Jede Zahl, jeder Name und Begriff muss in den Quellen vorkommen; Fragen, Meta-Sätze, überlange Sätze und lange wörtliche Passagen werden verworfen. Ohne KI-Schlüssel: drei Top-Titel.',
    },
    days: {},
  };
  try {
    const raw = JSON.parse(await fs.readFile(SUMMARY_FILE, 'utf8'));
    if (raw && typeof raw === 'object') {
      data.meta = { ...data.meta, ...(raw.meta || {}) };
      data.days = raw.days && typeof raw.days === 'object' ? raw.days : {};
    }
  } catch {
    // Neue Datei
  }
  data.days[date] = summary;
  data.meta.updatedAt = new Date().toISOString();
  await writeTextAtomic(SUMMARY_FILE, JSON.stringify(data, null, 2) + '\n');
  const dropped = summary.dropped?.length ? `, ${summary.dropped.length} Satz/Sätze verworfen` : '';
  console.log(`[fetch-brief] Tageszusammenfassung ${date}: ${summary.kind}${summary.ai ? ' (KI, geprüft)' : ' (ohne KI: Top-Titel)'}${dropped}`);
}

async function main() {
  const aiKeys = logAiConfig(process.env);
  const hasAi = aiKeys.account && aiKeys.token;
  const force = process.env.BRIEF_FORCE === '1';
  const draftOut = String(process.env.BRIEF_DRAFT_OUT || '').trim();
  if (!hasAi && !force) {
    try {
      const existing = JSON.parse(await fs.readFile(OUT_SRC, 'utf8'));
      const list = Array.isArray(existing) ? existing : (existing?.items || []);
      const hasAiEntries = list.some((e) => e && e.auto && /^workers-ai/.test(String(e.aiMode || '')));
      if (hasAiEntries) {
        console.log('[fetch-brief] Bestehende KI-Einträge gefunden; überschreibe ohne Workers-AI-Zugang nicht. (BRIEF_FORCE=1 erzwingt)');
        return;
      }
    } catch {
      // Keine bestehende Datei
    }
  }
  if (force && !hasAi) {
    console.warn('[fetch-brief] WARNUNG: BRIEF_FORCE=1 ohne Workers-AI-Zugang. KI-Kurzfassungen werden durch Titel ersetzt.');
  }

  const { merged, autoCount, manualCount, rejected, dailySummaries, feedErrors, noNewItems } = await buildBrief({ env: process.env });

  // Manueller Entwurf (z. B. GitHub-Actions-Artefakt): nur die erzeugte Datei
  // schreiben, bestehende Brief-, Tages- und Indexdaten bleiben unberührt.
  if (draftOut) {
    const draftPath = path.isAbsolute(draftOut) ? draftOut : path.join(ROOT, draftOut);
    await writeTextAtomic(draftPath, JSON.stringify(merged, null, 2) + '\n');
    console.log(`[fetch-brief] Entwurf geschrieben: ${merged.length} Einträge -> ${draftOut} (Hauptdaten unverändert)`);
    return;
  }

  if (!noNewItems) {
    const json = JSON.stringify(merged, null, 2) + '\n';
    await writeTextAtomic(OUT_SRC, json);
    await writeTextAtomic(OUT_DATA, json);
  } else {
    console.warn('[fetch-brief] Keine neuen Meldungen - bestehende brief.json bleibt unverändert.');
  }

  if (dailySummaries.length) {
    for (const { date, summary } of dailySummaries) await writeDailySummary(date, summary);
  } else {
    console.warn('[fetch-brief] Keine Tageszusammenfassung erzeugt (keine Meldungen des Tages).');
  }

  // Deutliche Warnung, wenn trotz vorhandenem Key keine KI-Zusammenfassung entstand.
  if (hasAi && !noNewItems) {
    if (aiStats.failed > 0) {
      warnAiFailure(`Workers AI: ${aiStats.failed} von ${aiStats.calls} Aufrufen fehlgeschlagen (Modell ${AI_MODEL}). Erste Meldung: ${aiStats.firstError}`);
    } else if (!dailySummaries.some((d) => d.summary.ai)) {
      warnAiFailure(`Workers AI erreichbar, aber keine KI-Tageszusammenfassung erzeugt (Modell ${AI_MODEL}).`);
    } else {
      console.log(`[fetch-brief] Workers AI: ${aiStats.calls} Aufrufe, ${aiStats.ok} erfolgreich (Modell ${AI_MODEL}).`);
    }
  }

  // Tagesbasierte Ablage (data/brief/YYYY-MM-DD.json + index.json) und Kompatibilitätsdatei neu bauen.
  // Fehler hier müssen den Lauf abbrechen: Sonst würden neue Meldungen ohne passende
  // Tagesdateien/Index committed und der Deploy zeigte weiter den alten Briefstand.
  process.env.BRIEF_UPDATED_NOW = '1';
  const { execSync } = await import('node:child_process');
  execSync('node scripts/build-brief-storage.mjs', { cwd: ROOT, stdio: 'inherit' });

  // build-brief-storage synchronisiert src/data/ -> data/ für alle geteilten Dateien.
  console.log('[fetch-brief] Tagesdateien und Index aktualisiert.');

  if (feedErrors.length) console.warn(`[fetch-brief] ${feedErrors.length} Quelle(n) fehlgeschlagen: ${feedErrors.map((f) => f.url).join(', ')}`);
  if (noNewItems) {
    console.log(`[fetch-brief] Keine neuen Meldungen; Tagesablage wurde trotzdem für den aktuellen Tag aktualisiert (${merged.length} bestehende Einträge).`);
  } else {
    console.log(`[fetch-brief] Wrote ${merged.length} entries (${autoCount} auto, ${manualCount} manual, ${rejected} rejected) -> src/data/brief.json + data/brief.json`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => {
    console.error('[fetch-brief] Fehler:', e?.message || e);
    process.exit(1);
  });
}
