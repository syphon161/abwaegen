import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { FEEDS, fetchFeed, summarizeItem, AI_MODEL, SYSTEM_PROMPT } from '../src/lib/brief-core.mjs';
import syncData from './sync-data.mjs';

const ROOT = process.cwd();
const OUT_SRC = path.join(ROOT, 'src/data/brief.json');
const OUT_DATA = path.join(ROOT, 'data/brief.json');

function clampToSentences(text, max = 2, maxChars = 360) {
  const sentences = String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9""(])/).map(s=>s.trim()).filter(Boolean);
  let out = sentences.length === 0 ? String(text || '').trim() : sentences.slice(0, max).join(' ');
  if (out.length > maxChars) {
    const parts = out.split(/(?<=[.!?])\s+/).filter(Boolean);
    out = '';
    for (const p of parts) { const next = out ? out + ' ' + p : p; if (next.length <= maxChars) out = next; else break; }
    if (!out) out = String(text || '').slice(0, maxChars - 1).trimEnd() + '.';
  }
  return out.trim();
}

async function summarizeWithCloudflareRest(sourceText, title) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_AI_TOKEN;
  if (!accountId || !token) return null;
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${AI_MODEL}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Titel: ${title}\nQuelltext: ${sourceText}` }
      ],
      temperature: 0.1,
      max_tokens: 220,
    })
  });
  if (!res.ok) throw new Error(`Workers AI REST ${res.status}`);
  const json = await res.json();
  const text = json?.result?.response;
  if (typeof text !== 'string' || !text.trim()) throw new Error('Workers AI REST: leere Antwort');
  return clampToSentences(text, 2, 360);
}

async function summarizeWithRestFallback(item, feed) {
  const sourceText = `${item.title || ''}. ${item.description || ''}`.replace(/\s+/g, ' ').trim();
  const rest = await summarizeWithCloudflareRest(sourceText, item.title || '').catch((e) => {
    console.warn('[fetch-brief] Workers AI REST fehlgeschlagen:', e?.message || e);
    return null;
  });
  if (rest) {
    const fakeEnv = { AI: { run: async () => ({ response: rest }) } };
    return summarizeItem(item, feed, fakeEnv);
  }
  return summarizeItem(item, feed, {});
}

function normalizeExistingEntry(e) {
  const out = { ...e };
  const aiUsed = out.aiMode === 'workers-ai-binding';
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
  for (const [day, arr] of byDay.entries()) {
    const byFaction = new Map();
    for (const it of arr) {
      const f = it.faction || 'Unbekannt';
      if (!byFaction.has(f)) byFaction.set(f, []);
      byFaction.get(f).push(it);
    }
    const factions = [...byFaction.keys()].sort((a,b)=>a.localeCompare(b,'de'));
    const pick = [];
    while (pick.length < maxPerDay && factions.some(f => (byFaction.get(f)||[]).length)) {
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

function priorityRank(cat) {
  return ({ gesetz: 0, abstimmung: 1, regierung: 2, debatte: 3, meldung: 4, 'kleine-anfrage': 5 })[cat] ?? 9;
}

function loadLandtagswahlenData() {
  try {
    const data = readFileSync('../data/landtagswahlen.json', 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function addOutlookEntries(stories, landtagData) {
  // Group stories by date
  const byDay = new Map();
  for (const story of stories) {
    const day = story.date;
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(story);
  }

  // Check for elections/events on each date
  const dateStrings = [...byDay.keys()];

  // Build outlook for each date
  const outlooks = {};
  for (const date of dateStrings) {
    outlooks[date] = {
      stateElections: [],
      bundestagVotes: [],
      events: []
    };

    // Check for state elections on this date
    if (landtagData) {
      landtagData.forEach(lt => {
        if (lt.nextDate === date) {
          outlooks[date].stateElections.push({
            state: lt.state,
            name: lt.nextName || 'Landtagswahl',
            date: lt.nextDate,
            source: lt.officialUrl || 'Bundeswahlleiterin'
          });
        }
      });
    }

    // Check for Bundestag votes (placeholder - would need agenda data)
    // Could be extended to check btw2025 agenda data

    // Add generic event info if no specific elections
    if (outlooks[date].stateElections.length === 0) {
      outlooks[date].events.push('Keine staatlichen Wahlen an diesem Tag geplant');
    }
  }

  // Attach outlook to each story
  stories.forEach(story => {
    if (outlooks[story.date]) {
      story._outlook = outlooks[story.date];
    }
  });

  return stories;
}

export async function buildBrief({ env = process.env, existing = null } = {}) {
  let previous = existing;
  if (!previous) {
    try { previous = JSON.parse(await fs.readFile(OUT_SRC, 'utf8')); } catch { previous = []; }
  }
  const manual = (Array.isArray(previous) ? previous : []).filter((e) => !e.auto).map(normalizeExistingEntry);

  let auto = [];
  let rejected = 0;
  for (const feed of FEEDS) {
    try {
      const { items } = await fetchFeed(feed);
      let kept = 0;
      for (const item of items) {
        if (!item.link || !item.title) continue;
        const result = await summarizeWithRestFallback(item, feed);
        if (result.ok) {
          auto.push(result.entry);
          kept++;
        } else {
          rejected++;
          console.warn(`[fetch-brief] Verworfen: ${item.title || item.link} (${result.reason})`);
        }
      }
      console.log(`[fetch-brief] ok ${feed.url} / ${kept}/${items.length}`);
    } catch (e) {
      console.warn(`[fetch-brief] warn ${feed.url}: ${e?.message || e}`);
    }
  }

  const seen = new Set();
  auto = auto.filter((e) => {
    const key = e.sources?.[0]?.url || e.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const nonKA = auto.filter((e) => e.category !== 'kleine-anfrage');
  const ka = selectBalancedKleineAnfragen(auto.filter((e) => e.category === 'kleine-anfrage'), 3);
  const selected = [...nonKA, ...ka]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || priorityRank(a.category) - priorityRank(b.category) || String(a.title).localeCompare(String(b.title)))
    .slice(0, 40);

  // Load landtag data for outlook
  const landtagData = loadLandtagswahlenData();

  // Add outlook information
  const withOutlook = addOutlookEntries(selected, landtagData);

  const merged = [...withOutlook, ...manual]
    .map(normalizeExistingEntry)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || priorityRank(a.category) - priorityRank(b.category));

  // Truncated slugs can collide (e.g. two articles below the same URL path).
  // Disambiguate with a stable hash of the source URL instead of dropping an entry.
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
  return { merged, autoCount: selected.length, manualCount: manual.length, rejected };
}

async function main() {
  const hasRestAi = !!(process.env.CLOUDFLARE_ACCOUNT_ID && (process.env.CLOUDFLARE_API_TOKEN || process.env.CF_AI_TOKEN));
  const force = process.env.BRIEF_FORCE === '1';
  if (!hasRestAi && !force) {
    try {
      const existing = JSON.parse(await fs.readFile(OUT_SRC, 'utf8'));
      const hasBindingAi = Array.isArray(existing) && existing.some((e) => e && e.auto && e.aiMode === 'workers-ai-binding');
      if (hasBindingAi) {
        console.log('[fetch-brief] Bestehende Workers-AI-Binding-Einträge gefunden; überschreibe ohne REST-AI nicht. (BRIEF_FORCE=1 erzwingt)');
        return;
      }
    } catch {}
  }
  const { merged, autoCount, manualCount, rejected } = await buildBrief({ env: process.env });
  await fs.mkdir(path.dirname(OUT_SRC), { recursive: true });
  await fs.mkdir(path.dirname(OUT_DATA), { recursive: true });
  const json = JSON.stringify(merged, null, 2) + '\n';
  await fs.writeFile(OUT_SRC, json, 'utf8');
  await fs.writeFile(OUT_DATA, json, 'utf8');
  // Rebuild day-based storage (data/brief/YYYY-MM-DD.json + index.json) and compat src/data/brief.json
  process.env.BRIEF_UPDATED_NOW = '1';
  try {
    const { execSync } = await import('node:child_process');
    execSync('node scripts/build-brief-storage.mjs', { cwd: ROOT, stdio: 'inherit' });
  } catch (e) {
    console.warn('[fetch-brief] build-brief-storage failed:', e?.message || e);
  }
  console.log(`[fetch-brief] Wrote ${merged.length} entries (${autoCount} auto, ${manualCount} manual, ${rejected} rejected) -> src/data/brief.json + data/brief.json`);

// Sync src/data/ -> data/ for all shared data files
try {
  await syncData.syncData();
  console.log('[fetch-brief] Synced src/data/ -> data/');
} catch (e) {
  console.warn('[fetch-brief] Sync warning:', e?.message || e);
}
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => {
    console.error('[fetch-brief] Fehler:', e?.message || e);
    process.exit(1);
  });
}
