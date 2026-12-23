// Offizielle RSS-Quellen. URLs am 2026-12-23 abgerufen und auf gültiges RSS geprüft.
// Es werden nur Titel, Link und eine eigene Kurzfassung übernommen – keine Quelltexte.
export const FEEDS = [
  // Bundestag inkl. Tagesordnungen
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag – heute im Bundestag (hib)' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/aktuellethemen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag – Aktuelle Themen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/pressemitteilungen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag – Pressemitteilungen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/tagesordnungen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag – Tagesordnungen' },
  // Bundesregierung
  { url: 'https://www.bundesregierung.de/service/rss/breg-de/1151242/feed.xml', tag: 'Bundesregierung', institution: 'bundesregierung', sourceLabel: 'Bundesregierung – kompakt' },
  { url: 'https://www.bundesregierung.de/service/rss/breg-de/1151244/feed.xml', tag: 'Bundesregierung', institution: 'bundesregierung', sourceLabel: 'Bundesregierung – Pressemitteilungen' },
  // Bundesrat
  { url: 'https://www.bundesrat.de/SiteGlobals/Functions/RSSFeed/RSSGenerator_top_plenumkompakt.xml', tag: 'Bundesrat', institution: 'bundesrat', sourceLabel: 'Bundesrat – Plenum kompakt' },
  // tagesschau
  { url: 'https://www.tagesschau.de/xml/rss2', tag: 'tagesschau', institution: 'tagesschau', sourceLabel: 'Tagesschau – Aktuelle Meldungen' },
];

export const AI_MODEL = '@cf/meta/llama-3.1-8b-instruct';
export const SYSTEM_PROMPT = [
  'Du fasst politische Meldungen neutral zusammen.',
  'Strenge Regeln:',
  '- Keine Wertung.',
  '- Keine Adjektive mit Bias.',
  '- Nur Inhalte aus dem Quelltext.',
  '- Keine Zahlen erfinden.',
  '- Keine Namen erfinden.',
  '- Maximal 3 kurze Sätze.',
  '- Deutsch.',
  '- Wenn der Quelltext zu wenig enthält: gib nur die sicher belegten Fakten aus dem Quelltext wieder.',
].join('\n');

export const DAILY_SUMMARY_SENTENCES = 5;
export const DAILY_SUMMARY_PROMPT = [
  'Du fasst die politischen Meldungen eines Tages neutral zusammen.',
  'Strenge Regeln:',
  `- Genau ${DAILY_SUMMARY_SENTENCES} kurze Sätze.`,
  '- Nur Fakten aus den übergebenen Meldungen des Tages.',
  '- Keine Zahlen erfinden; nenne Zahlen nur, wenn sie in den Meldungen stehen.',
  '- Keine Namen oder Orte erfinden.',
  '- Keine Wertung, keine Adjektive mit Bias.',
  '- Deutsch.',
].join('\n');

function decodeEntities(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(tag, xml) {
  const m = xml.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'i'));
  return m ? decodeEntities(m[1]) : '';
}

export function parseRss(xml) {
  const items = [];
  const blocks = String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi);
  for (const match of blocks) {
    const block = match[1];
    const title = pick('title', block);
    const link = pick('link', block) || pick('guid', block);
    const description = pick('description', block);
    const categories = [...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)]
      .map((c) => decodeEntities(c[1]))
      .filter(Boolean);
    const pubDateRaw = pick('pubDate', block) || pick('dc:date', block);
    let date = '';
    if (pubDateRaw) {
      const d = new Date(pubDateRaw);
      if (!Number.isNaN(d.getTime())) date = d.toISOString().slice(0, 10);
    }
    if (!date) {
      // Manche Feeds (z. B. Bundesrat) tragen das Datum nur im Titel: "18.12.2026 | …".
      const m = String(pubDateRaw || title).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
      if (m) date = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    }
    if (!date) {
      const m = String(pubDateRaw || title).match(/(\d{4}-\d{2}-\d{2})/);
      if (m) date = m[1];
    }
    items.push({ title, link, description, categories, date });
  }
  return items;
}

export function slug(s) {
  return String(s).toLowerCase().replace(/https?:\/\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'mc_cid', 'mc_eid'];

// Vergleichbare URL: ohne Fragment, Tracking-Parameter und abschließenden Slash.
export function canonicalUrl(url) {
  try {
    const u = new URL(String(url));
    u.hash = '';
    for (const p of TRACKING_PARAMS) u.searchParams.delete(p);
    return u.toString().replace(/\/$/, '');
  } catch {
    return String(url || '').trim().replace(/\/$/, '');
  }
}

// Vergleichbarer Titel: Datumspräfixe (z. B. "18.12.2026 | ") und Satzzeichen entfernt.
export function normalizeTitle(title) {
  return String(title || '')
    .replace(/^\s*\d{1,2}\.\d{1,2}\.\d{4}\s*[|–-]\s*/, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Roh-Meldungen (vor der Zusammenfassung) deduplizieren: gleiche URL oder gleicher Titel.
export function dedupeFeedItems(items) {
  const byUrl = new Map();
  const byTitle = new Map();
  const out = [];
  for (const item of items || []) {
    const urlKey = canonicalUrl(item.link || '');
    const titleKey = normalizeTitle(item.title);
    const existing = (urlKey && byUrl.get(urlKey)) || (titleKey && byTitle.get(titleKey));
    if (existing) {
      existing.categories = [...new Set([...(existing.categories || []), ...(item.categories || [])])];
      if (String(item.date || '') > String(existing.date || '')) existing.date = item.date;
      if (urlKey) byUrl.set(urlKey, existing);
      if (titleKey) byTitle.set(titleKey, existing);
      continue;
    }
    out.push(item);
    if (urlKey) byUrl.set(urlKey, item);
    if (titleKey) byTitle.set(titleKey, item);
  }
  return out;
}

// Fertige Brief-Einträge deduplizieren: gleiche URL oder gleicher Titel; Quellen werden zusammengeführt.
export function dedupeEntries(entries) {
  const byUrl = new Map();
  const byTitle = new Map();
  const out = [];
  for (const entry of entries || []) {
    const urlKey = canonicalUrl(entry.sources?.[0]?.url || '');
    const titleKey = normalizeTitle(entry.title);
    const existing = (urlKey && byUrl.get(urlKey)) || (titleKey && byTitle.get(titleKey));
    if (existing) {
      existing.sources = existing.sources || [];
      const seen = new Set(existing.sources.map((s) => canonicalUrl(s.url)));
      for (const s of entry.sources || []) {
        const key = canonicalUrl(s.url);
        if (key && !seen.has(key)) { existing.sources.push(s); seen.add(key); }
      }
      existing.tags = [...new Set([...(existing.tags || []), ...(entry.tags || [])])];
      if (String(entry.date || '') > String(existing.date || '')) existing.date = entry.date;
      if (urlKey) byUrl.set(urlKey, existing);
      if (titleKey) byTitle.set(titleKey, existing);
      continue;
    }
    out.push(entry);
    if (urlKey) byUrl.set(urlKey, entry);
    if (titleKey) byTitle.set(titleKey, entry);
  }
  return out;
}

function splitSentences(text) {
  const safe = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b(\d{1,2})\./g, '$1<dot>')
    .replace(/\b(z\.\s*B|u\.\s*a|Nr|Dr|Prof|Abs|Art|bzw|ca|vgl)\./gi, '$1<dot>');
  return safe
    .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9"\(])/)
    .map((s) => s.replace(/<dot>/g, '.').trim())
    .filter(Boolean);
}

function clampToSentences(text, max = 3, maxChars = 420) {
  const sentences = splitSentences(text);
  let out = sentences.length === 0 ? String(text || '').trim() : sentences.slice(0, max).join(' ');
  if (out.length > maxChars) {
    const parts = splitSentences(out);
    out = '';
    for (const p of parts) {
      const next = out ? out + ' ' + p : p;
      if (next.length <= maxChars) out = next; else break;
    }
    if (!out) out = String(text || '').slice(0, maxChars - 1).trimEnd() + '.';
  }
  return out.trim();
}

function normalizeForMatch(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function extractNumbers(text) {
  const matches = String(text || '').match(/\b\d{1,3}(?:[.\s]\d{3})*(?:,\d+)?|\b\d+(?:[.,]\d+)?\b/g) || [];
  return [...new Set(matches.map((m) => m.trim()).filter(Boolean))];
}

function extractNameCandidates(text) {
  const out = new Set();
  const s = String(text || '');
  const re = /\b([A-ZÄÖÜ][a-zäöüß]{2,}(?:[- ][A-ZÄÖÜ][a-zäöüß]{2,}){0,2})\b/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const token = m[1].trim();
    const ignore = new Set(['Der', 'Die', 'Das', 'Ein', 'Eine', 'Bundestag', 'Deutschland', 'Berlin', 'Quelle', 'Meldung', 'Thema', 'Hintergrund', 'Deutscher', 'Deutsche']);
    if (ignore.has(token)) continue;
    out.add(token);
  }
  return [...out];
}

function sourceContains(sourceText, value) {
  const src = normalizeForMatch(sourceText);
  const val = normalizeForMatch(value);
  if (!val) return true;
  if (src.includes(val)) return true;
  const numSrc = src.replace(/\s/g, '');
  const numVal = val.replace(/\s/g, '');
  if (/\d/.test(val) && numSrc.includes(numVal)) return true;
  return false;
}

export function summaryIsGrounded(summary, sourceText) {
  const numbers = extractNumbers(summary);
  for (const n of numbers) {
    if (!sourceContains(sourceText, n)) return { ok: false, reason: `Zahl nicht im Quelltext: ${n}` };
  }
  const names = extractNameCandidates(summary);
  for (const name of names) {
    if (!sourceContains(sourceText, name)) return { ok: false, reason: `Name/Begriff nicht im Quelltext: ${name}` };
  }
  return { ok: true };
}

// Zahlwörter gelten wie Ziffern als Zahlen. "ein/eine" bleibt Artikel und wird nicht gezählt.
const NUMBER_WORDS = ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'zwanzig', 'dreißig', 'hundert', 'tausend', 'million', 'millionen', 'milliarde', 'milliarden'];

function normalizeNumberToken(raw) {
  return String(raw).replace(/[.\s]/g, '').replace(',', '.');
}

// Zahlen-Token mit normalisiertem Wert, damit "1.000" und "1000" gleich zählen.
export function extractNumberTokens(text) {
  const tokens = [];
  const s = String(text || '');
  const digitRe = /\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
  let m;
  while ((m = digitRe.exec(s)) !== null) {
    tokens.push({ raw: m[0], kind: 'digit', value: normalizeNumberToken(m[0]) });
  }
  const wordRe = new RegExp(`\\b(${NUMBER_WORDS.join('|')})\\b`, 'gi');
  while ((m = wordRe.exec(s)) !== null) {
    tokens.push({ raw: m[0], kind: 'word', value: m[0].toLowerCase() });
  }
  return tokens;
}

// Jede Zahl im Text muss als exakt gleicher Zahlen-Token in der Quelle vorkommen.
export function numbersAreGrounded(text, sourceText) {
  const source = extractNumberTokens(sourceText);
  const digits = new Set(source.filter((t) => t.kind === 'digit').map((t) => t.value));
  const words = new Set(source.filter((t) => t.kind === 'word').map((t) => t.value));
  for (const token of extractNumberTokens(text)) {
    if (token.kind === 'digit' && !digits.has(token.value)) return { ok: false, number: token.raw };
    if (token.kind === 'word' && !words.has(token.value)) return { ok: false, number: token.raw };
  }
  return { ok: true };
}

// Prüft, ob die Zusammenfassung längere Passagen wörtlich aus dem Quelltext übernimmt.
export function hasCopiedSpan(summary, sourceText, minWords = 12) {
  const s = normalizeForMatch(summary).toLowerCase();
  const src = normalizeForMatch(sourceText).toLowerCase();
  if (!s || !src) return false;
  const words = s.split(/\s+/);
  if (words.length < minWords) return s.length >= 60 && src.includes(s);
  for (let i = 0; i + minWords <= words.length; i++) {
    if (src.includes(words.slice(i, i + minWords).join(' '))) return true;
  }
  return false;
}

// Entfernt Listen-Nummerierung, Aufzählungszeichen und Markdown aus der KI-Antwort.
function cleanSummaryText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-–•*]|\d{1,2}[.)])\s+/, ''))
    .join(' ')
    .replace(/^\s*(?:hier (?:ist|sind)[^:]*:|zusammenfassung[^:]*:)\s*/i, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const META_SENTENCE = /^(hier (?:ist|sind|folgt)|zusammenfassung\b|im folgenden\b|die (?:folgende|wichtigsten) )/i;

// 5-Satz-Zusammenfassung: Sätze mit Zahlen, die nicht in den Tagesmeldungen stehen, werden verworfen.
export function validateDailySummary(text, items, max = DAILY_SUMMARY_SENTENCES) {
  const list = items || [];
  // Das Datum gehört zum Tageskontext (z. B. "23. Dezember"), nicht zu den erfundenen Zahlen.
  const corpus = [list[0]?.date || '', ...list.map((it) => `${it.title || ''} ${it.summary || ''}`)].join(' ');
  const kept = [];
  const dropped = [];
  const seen = new Set();
  for (const sentence of splitSentences(text)) {
    if (kept.length >= max) break;
    if (META_SENTENCE.test(sentence)) { dropped.push({ sentence, reason: 'Meta-Satz' }); continue; }
    const key = sentence.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (seen.has(key)) { dropped.push({ sentence, reason: 'Dopplung' }); continue; }
    const check = numbersAreGrounded(sentence, corpus);
    if (check.ok) { kept.push(sentence); seen.add(key); }
    else dropped.push({ sentence, reason: `Zahl nicht in den Quellen: ${check.number}` });
  }
  return { kept, dropped };
}

export function rankEntries(entries) {
  return (entries || []).slice().sort((a, b) =>
    relevanceScore(b) - relevanceScore(a) ||
    String(b.date || '').localeCompare(String(a.date || '')) ||
    String(a.title || '').localeCompare(String(b.title || ''), 'de')
  );
}

export function topEntries(entries, n = 3) {
  return rankEntries(entries).slice(0, n);
}

// Pro Tag höchstens maxPerDay Einträge (nach Relevanz), damit ein Tag die Auswahl nicht dominiert.
export function limitEntriesPerDay(entries, maxPerDay = 8) {
  const counts = new Map();
  const out = [];
  for (const entry of rankEntries(entries)) {
    const day = entry.date || '';
    const n = counts.get(day) || 0;
    if (n >= maxPerDay) continue;
    counts.set(day, n + 1);
    out.push(entry);
  }
  return out;
}

export function buildDailySummaryPrompt(items) {
  const date = items?.[0]?.date || 'ohne Datum';
  const lines = (items || []).map((it, i) => {
    const source = it.sources?.[0]?.label || it.sourceLabel || '';
    const summary = it.summary && it.summary !== it.title ? ` – ${it.summary}` : '';
    return `${i + 1}. ${it.title || ''}${summary}${source ? ` (${source})` : ''}`;
  });
  return {
    system: DAILY_SUMMARY_PROMPT,
    user: `Meldungen des Tages (${date}):\n${lines.join('\n')}\n\nFasse ausschließlich diese Meldungen in ${DAILY_SUMMARY_SENTENCES} Sätzen zusammen.`,
  };
}

// Ergebnis der Tageszusammenfassung: KI-Text (geprüft) oder drei Top-Titel als Ersatz.
export function finalizeDailySummary(text, items) {
  const list = items || [];
  const date = list[0]?.date || new Date().toISOString().slice(0, 10);
  const top = topEntries(list, 3).map((e) => ({ id: e.id, title: e.title, url: e.sources?.[0]?.url || '' }));
  const fallback = {
    date,
    kind: 'top-titles',
    ai: false,
    label: 'Ohne KI – Top-Meldungen',
    sentences: [],
    dropped: [],
    top,
    text: top.map((t) => t.title).join(' · '),
  };
  if (!list.length) return { ...fallback, top: [], text: '' };

  const { kept, dropped } = validateDailySummary(cleanSummaryText(text), list);
  if (!kept.length) return { ...fallback, dropped };
  return {
    date,
    kind: 'ai',
    ai: true,
    label: 'KI-Zusammenfassung',
    model: AI_MODEL,
    generatedAt: new Date().toISOString(),
    sentences: kept,
    dropped,
    text: kept.join(' '),
  };
}

// Workers-AI-Binding (Cloudflare Worker). GitHub Actions nutzt stattdessen die REST-Variante.
export async function generateDailySummary(items, env = {}) {
  if (!items?.length) return finalizeDailySummary('', items || []);
  if (!env?.AI || typeof env.AI.run !== 'function') return finalizeDailySummary('', items);
  const { system, user } = buildDailySummaryPrompt(items);
  try {
    const result = await env.AI.run(AI_MODEL, {
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      temperature: 0.2,
      max_tokens: 480,
    });
    const text = typeof result?.response === 'string'
      ? result.response
      : (Array.isArray(result?.result) ? result.result.join(' ') : (result?.result?.response || ''));
    return finalizeDailySummary(text, items);
  } catch (e) {
    console.warn('[brief] Tageszusammenfassung (Workers AI) fehlgeschlagen:', e?.message || e);
    return finalizeDailySummary('', items);
  }
}

function stripBiasPhrases(text) {
  let s = String(text || '');
  const patterns = [
    /\bsehr wichtig\b/gi, /\bleider\b/gi, /\bzum Glück\b/gi, /\bskandalös\b/gi, /\bproblematisch\b/gi,
    /\berfolgreich\b/gi, /\bgescheitert\b/gi, /\bhistorisch\b/gi, /\bdramatisch\b/gi, /\bmassiv\b/gi,
  ];
  for (const p of patterns) s = s.replace(p, '').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function extractiveFallbackSummary(sourceText, maxSentences = 2) {
  const cleaned = normalizeForMatch(sourceText);
  const sentences = splitSentences(cleaned);
  if (sentences.length === 0) return cleaned.slice(0, 280);
  const picked = [];
  for (const sentence of sentences) {
    if (picked.length >= maxSentences) break;
    if (sentence.length < 20) continue;
    picked.push(sentence);
  }
  const out = (picked.length ? picked : sentences.slice(0, maxSentences)).slice(0, maxSentences).join(' ');
  return out.trim();
}

// Relevanz: kleinere Zahl = wichtiger. Abstimmung/Beschluss vor Gesetz vor Regierung …
const CATEGORY_PRIORITY = {
  'abstimmung': 0,
  'gesetz': 1,
  'regierung': 2,
  'debatte': 3,
  'kleine-anfrage': 4,
  'meldung': 5,
  'termine': 6,
};

// New category for termine (appointments) - these go to "Termine der Woche"
const CATEGORY_TERMINE = 'termine';

// Category descriptions in German
function categoryDescription(category) {
  const descriptions = {
    'abstimmung': 'Entscheidung über einen konkreten Antrag oder eine Vorlage',
    'gesetz': 'Neue Gesetze oder Gesetzesänderungen',
    'regierung': 'Entscheidungen der Bundesregierung oder Minister',
    'debatte': 'Themen, die im Parlament beraten werden',
    'kleine-anfrage': 'Kleine Anfragen an die Regierung',
    'meldung': 'Kurze Meldungen und Informationen',
    'termine': 'Termine und Veranstaltungen (kommen nicht in "Heute", sondern in "Termine der Woche")',
  };
  return descriptions[category] || '';
}

// Priority order for sorting: lower number = higher priority (0 ist gültig!)
function categoryPriority(category) {
  return CATEGORY_PRIORITY[category] ?? 999;
}

// Relevance filter: determines if an item should appear "Heute" or be bundled under "Termine der Woche"
// Terminhinweise, Bildtermine and Protokollmeldungen should NOT appear in "Heute"
function shouldAppearToday(category, title, description) {
  const lowerTitle = (title || '').toLowerCase();
  const lowerDesc = (description || '').toLowerCase();
  
  // Terminhinweise and Bildtermine should NOT appear in "Heute"
  const termineIndicators = [
    /medienöffentliche termine/i,
    /bildtermin/i,
    /termine der woche/i,
    /öffentliche termine/i,
    /presstermin/i,
    /terminhinweis/i,
  ];
  
  for (const indicator of termineIndicators) {
    if (indicator.test(lowerTitle) || indicator.test(lowerDesc)) {
      return false; // Should NOT appear today, go to "Termine der Woche"
    }
  }
  
  // For other categories, check priority
  return true;
}

// Classification function: determines the category of a feed item
function classifyCategory(title, description) {
  const t = `${title} ${description}`.toLowerCase();

  // Check for termine first
  if (/termin|terminanhalt|bildtermine?/i.test(t)) {
    return CATEGORY_TERMINE;
  }

  // Check for Kleine Anfrage
  if (/kleine anfrage/i.test(t)) return 'kleine-anfrage';

  // Abstimmung und Beschluss zuerst (vor Gesetz)
  if (/abstimm|namentlich|angenommen|abgelehnt|beschlossen|beschluss/.test(t)) return 'abstimmung';

  // Check for gesetz
  if (/gesetz|gesetzentwurf|verabschied/.test(t)) return 'gesetz';

  // Check for regierung
  if (/regierung|bundeskabinett|minister|bundesregierung/.test(t)) return 'regierung';

  // Check for debatte (inkl. Tagesordnung/Plenarsitzung)
  if (/debatte|plenum|plenar|beratung|erste lesung|zweite lesung|dritte lesung|tagesordnung|sitzung/.test(t)) return 'debatte';

  // Default to meldung
  return 'meldung';
}

// Relevanz-Score: ausdrückliche Signale (Abstimmung > Beschluss > Gesetz) vor Kategorie.
const RELEVANCE_LADDER = [
  { re: /\babstimm|\bnamentlich|\bangenommen\b|\babgelehnt\b/i, score: 100 },
  { re: /\bbeschluss|\bbeschlossen\b/i, score: 90 },
  { re: /\bgesetz|\bgesetzentwurf|\bverabschiedet/i, score: 80 },
];
const RELEVANCE_BY_CATEGORY = { abstimmung: 95, gesetz: 75, regierung: 60, debatte: 50, 'kleine-anfrage': 30, meldung: 20, termine: 10 };

export function relevanceScore(entry = {}) {
  const text = `${entry.title || ''} ${entry.summary || ''}`;
  let score = RELEVANCE_BY_CATEGORY[entry.category] ?? 20;
  for (const step of RELEVANCE_LADDER) {
    if (step.re.test(text)) score = Math.max(score, step.score);
  }
  return score;
}


// Priority order for sorting: higher number = higher priority
// Priority order: Beschlüsse, Abstimmungen, Gesetze, Regierungsentscheidungen, Gerichtsentscheidungen, Debatten
// We use the CATEGORY_PRIORITY object above

// Maximum entries per day
const MAX_ENTRIES_PER_DAY = 8;

// Maximum termine entries per week section
const MAX_TERMINE_ENTRIES = 5;

// Function to filter and categorize feed items with relevance filtering
function filterAndCategorizeItems(itemsBySource) {
  // Collect all items
  const allItems = [];
  
  for (const [sourceTag, items] of Object.entries(itemsBySource)) {
    for (const item of items) {
      const category = classifyCategory(item.title || '', item.description || '');
      const appearanceToday = shouldAppearToday(category, item.title || '', item.description || '');
      
      allItems.push({
        ...item,
        category,
        appearanceToday,
      });
    }
  }
  
  // Separate termine from other categories
  const termineItems = allItems.filter(i => i.category === CATEGORY_TERMINE);
  const otherItems = allItems.filter(i => i.category !== CATEGORY_TERMINE);
  
  // Process termine items: bundle them under "Termine der Woche"
  const bundledTermine = bundleTermineItems(terminenItems);
  
  // Filter other items: only those that should appear today
  const todayItems = otherItems.filter(i => i.appearanceToday);
  
  // Sort by category priority (lower = more important), then by date desc, then by title
  todayItems.sort((a, b) => {
    const catPriority = categoryPriority(a.category) - categoryPriority(b.category);
    if (catPriority !== 0) return catPriority;
    return String(b.date).localeCompare(String(a.date)) || String(a.title).localeCompare(String(b.title));
  });
  
  // Take max 8 entries per day from today items
  const limitedToday = todayItems.slice(0, MAX_ENTRIES_PER_DAY);
  
  // Bundle termine entries - limit to MAX_TERMINE_ENTRIES
  const limitedTermine = bundledTermine.slice(0, MAX_TERMINE_ENTRIES);
  
  // Combine: limited today items first, then termine
  // But we need to ensure max 8 total per day
  // We'll return both bundles separately; the UI will handle the display
  
  return {
    todayItems: limitedToday,
    termineBundles: [limitedTermine],
    allCategories: Object.values(CATEGORY_PRIORITY),
  };
}

// Bundle termine items into a weekly section
function bundleTermineItems(terminenItems) {
  // Group by week
  const weekGroups = {};
  
  for (const item of terminenItems) {
    const date = item.date || new Date().toISOString().slice(0, 10);
    const weekKey = `KW${getWeekNumber(new Date(date))}`;
    
    if (!weekGroups[weekKey]) {
      weekGroups[weekKey] = [];
    }
    weekGroups[weekKey].push(item);
  }
  
  // Create bundles: one per week, limited entries
  const bundles = [];
  const weekKeys = Object.keys(weekGroups).sort();
  
  for (const weekKey of weekKeys) {
    const items = weekGroups[weekKey];
    // Take up to MAX_TERMINE_ENTRIES from this week
    const limited = items.slice(0, MAX_TERMINE_ENTRIES);
    bundles.push({
      week: weekKey,
      items: limited,
    });
  }
  
  // If no bundles, create a generic one
  if (bundles.length === 0 && terminenItems.length > 0) {
    bundles.push({
      week: 'aktuelle woche',
      items: terminenItems.slice(0, MAX_TERMINE_ENTRIES),
    });
  }
  
  return bundles;
}

// Get week number from date
function getWeekNumber(d) {
  const date = new Date(d);
  const jan1 = new Date(date.getFullYear(), 0, 1);
  return Math.floor((((date - jan1) / 86400000) + jan1.getDay() + 1) / 7);
}

// Generate a summary for termine items
function generateTermineSummary(item) {
  // Create a short summary from title and description
  const text = `${item.title || ''} ${item.description || ''}`.trim();
  return clampToSentences(text, 1, 200);
}

// Export all needed functions
export {
  categoryDescription,
  categoryPriority,
  MAX_ENTRIES_PER_DAY,
  MAX_TERMINE_ENTRIES,
  shouldAppearToday,
  classifyCategory,
  filterAndCategorizeItems,
  bundleTermineItems,
  generateTermineSummary,
  extractiveFallbackSummary,
};

// Eigene Kurzfassung via Workers AI binding (env.AI). Ohne KI wird nur der Titel übernommen.
export async function summarizeWithWorkersAi(aiBinding, sourceText, title) {
  const input = `Titel: ${title}\nQuelltext: ${sourceText}`;
  const result = await aiBinding.run(AI_MODEL, {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input }
    ],
    temperature: 0.1,
    max_tokens: 220,
  });
  const text = typeof result?.response === 'string'
    ? result.response
    : (Array.isArray(result?.result) ? result.result.join(' ') : (result?.result?.response || JSON.stringify(result)));
  return clampToSentences(stripBiasPhrases(String(text || '')), 3);
}

export async function summarizeItem(item, feed, env = {}) {
  const title = normalizeForMatch(item.title || '');
  const sourceText = normalizeForMatch(`${title}. ${item.description || ''}`);
  if (!title) return { ok: false, reason: 'Titel fehlt' };

  let summary = '';
  let mode = 'title-only';
  let aiDraft = false;
  let aiRejectReason = '';

  if (env?.AI && typeof env.AI.run === 'function') {
    try {
      const aiText = clampToSentences(stripBiasPhrases(await summarizeWithWorkersAi(env.AI, sourceText, title)), 3, 420);
      const grounded = summaryIsGrounded(aiText, sourceText);
      if (!aiText) aiRejectReason = 'Leere KI-Zusammenfassung';
      else if (!grounded.ok) aiRejectReason = grounded.reason;
      else if (hasCopiedSpan(aiText, sourceText)) aiRejectReason = 'KI-Zusammenfassung übernimmt Quelltext wörtlich';
      else {
        summary = aiText;
        mode = env.AI_MODE || 'workers-ai-binding';
        aiDraft = true;
      }
    } catch (e) {
      aiRejectReason = `Workers AI fehlgeschlagen: ${e?.message || e}`;
      console.warn('[brief] Workers AI fehlgeschlagen:', e?.message || e);
    }
  }

  if (!summary) {
    // Ohne (gültige) KI: nur den Titel übernehmen – keinen Quelltext kopieren.
    summary = title;
    mode = 'title-only';
    aiDraft = false;
  }

  const date = item.date || new Date().toISOString().slice(0, 10);
  return {
    ok: true,
    aiRejectReason: aiRejectReason || undefined,
    entry: {
      id: `auto-${slug(item.link || title).slice(0, 60)}`,
      date,
      title,
      summary,
      status: aiDraft ? 'KI-Entwurf (quellenbasiert)' : 'Ohne KI – nur Titel',
      lastChecked: date,
      sources: [{ label: feed.sourceLabel, url: item.link, date }],
      tags: [feed.tag, 'Automatisch', ...(aiDraft ? ['KI-Entwurf'] : [])],
      auto: true,
      aiDraft,
      aiMode: mode,
      category: classifyCategory(title, item.description || ''),
    },
  };
}

export async function fetchFeed(feed) {
  const res = await fetch(feed.url, {
    headers: {
      'accept': 'application/rss+xml, application/xml, text/xml, */*',
      'user-agent': 'abwaegen-brief/1.0 (+https://abwaegen.syphon161.workers.dev)',
    },
  });
  if (!res.ok) throw new Error(`Feed ${feed.url} failed: HTTP ${res.status}`);
  const xml = await res.text();
  const items = parseRss(xml);
  if (!items.length) throw new Error(`Feed ${feed.url} enthält keine RSS-Einträge`);
  return { feed, items };
}
