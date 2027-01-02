// RSS-/Atom-Quellen des Daily Brief. URLs am 2026-12-29 abgerufen und auf gültige Feeds geprüft.
// Institutionelle Feeds (Bundestag, Bundesregierung, Bundesrat) sind per Definition politisch;
// alle übrigen Quellen (Medien, Statistik) müssen den Politikfilter bestehen.
// Es werden nur Titel, Link und eine eigene Kurzfassung übernommen. Es wurden keine Quelltexte verwendet.
const POLITICAL_INSTITUTIONS = ['bundestag', 'bundesregierung', 'bundesrat'];

export const FEEDS = [
  // Bundestag inkl. Tagesordnungen
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag: heute im Bundestag (hib)' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/aktuellethemen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag: Aktuelle Themen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/pressemitteilungen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag: Pressemitteilungen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/tagesordnungen.rss', tag: 'Bundestag', institution: 'bundestag', sourceLabel: 'Deutscher Bundestag: Tagesordnungen' },
  // Bundesregierung
  { url: 'https://www.bundesregierung.de/service/rss/breg-de/1151242/feed.xml', tag: 'Bundesregierung', institution: 'bundesregierung', sourceLabel: 'Bundesregierung: kompakt' },
  { url: 'https://www.bundesregierung.de/service/rss/breg-de/1151244/feed.xml', tag: 'Bundesregierung', institution: 'bundesregierung', sourceLabel: 'Bundesregierung: Pressemitteilungen' },
  // Bundesrat
  { url: 'https://www.bundesrat.de/SiteGlobals/Functions/RSSFeed/RSSGenerator_top_plenumkompakt.xml', tag: 'Bundesrat', institution: 'bundesrat', sourceLabel: 'Bundesrat: Plenum kompakt' },
  // tagesschau: nur Inland und Ausland (keine Kultur-, Sport- oder Boulevard-Feeds)
  { url: 'https://www.tagesschau.de/inland/index~rss2.xml', tag: 'tagesschau', institution: 'tagesschau', sourceLabel: 'Tagesschau: Inland' },
  { url: 'https://www.tagesschau.de/ausland/index~rss2.xml', tag: 'tagesschau', institution: 'tagesschau', sourceLabel: 'Tagesschau: Ausland' },
  // Öffentlich-rechtliche Medien: nur Politik- bzw. Nachrichtenfeeds ohne Boulevard/Paywall,
  // alle mit Politikfilter (siehe isPoliticalItem).
  { url: 'https://www.zdfheute.de/rss/zdf/nachrichten/politik', tag: 'zdf', institution: 'medien', sourceLabel: 'ZDFheute: Politik' },
  { url: 'https://www.deutschlandfunk.de/politikportal-100.rss', tag: 'dlf', institution: 'medien', sourceLabel: 'Deutschlandfunk: Politik' },
  { url: 'https://feeds.br24.de/rss/nachrichten', tag: 'br24', institution: 'medien', sourceLabel: 'BR24: Nachrichten' },
  { url: 'https://www.rbb24.de/politik/index.xml/feed=rss.xml', tag: 'rbb24', institution: 'medien', sourceLabel: 'rbb24: Politik' },
  { url: 'https://www.ndr.de/nachrichten/info/index~rss2.xml', tag: 'ndr', institution: 'medien', sourceLabel: 'NDR Info' },
  { url: 'https://www.mdr.de/nachrichten/index-rss.xml', tag: 'mdr', institution: 'medien', sourceLabel: 'MDR: Nachrichten' },
  { url: 'https://www.swr.de/~rss/swraktuell/index.xml', tag: 'swr', institution: 'medien', sourceLabel: 'SWR Aktuell' },
  // WDR liefert Atom (<entry>) statt RSS (<item>).
  { url: 'https://www1.wdr.de/uebersicht-100.feed', tag: 'wdr', institution: 'medien', sourceLabel: 'WDR: Nachrichten' },
  { url: 'https://www.hessenschau.de/politik/index.rss', tag: 'hessenschau', institution: 'medien', sourceLabel: 'hessenschau: Politik' },
  // Deutsche Welle: allgemeiner Feed :  Lifestyle-/Hobbyeinträge müssen über
  // politischeRelevance herausfallen.
  { url: 'https://rss.dw.com/rdf/rss-de-all', tag: 'dw', institution: 'medien', sourceLabel: 'Deutsche Welle: Nachrichten' },
  // Amtliche Statistik: durchläuft den Politikfilter.
  { url: 'https://www.destatis.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/Aktuell.xml', tag: 'destatis', institution: 'destatis', sourceLabel: 'Destatis: Aktuell' },
];

const BROKEN_TITLE_PATTERN = /^[^:\n]{2,48}:\s*(?:kompakt|pressemitteilungen?|rss|feed|newsletter|übersicht|aktuell|nachrichten|politik|termine?)$/i;
const BROKEN_TITLE_WORDS = /^(?:bundesregierung|bundestag|bundesrat|tagesschau|zdfheute|deutschlandfunk|ndr info|wdr|swr|mdr|rbb24|br24|destatis)\s*:\s*(?:kompakt|pressemitteilungen?|aktuell|nachrichten|politik)$/i;

/** Erkennt kaputte Feed- oder Quelllabels, die nie als Meldungsueberschrift taugen. */
export function isBrokenBriefTitle(title, entry = {}) {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return true;
  const lower = clean.toLocaleLowerCase('de-DE');
  const feedLabels = (FEEDS || []).map((f) => String(f.sourceLabel || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('de-DE')).filter(Boolean);
  if (feedLabels.includes(lower)) return true;
  const entryLabels = [
    entry?.feed?.sourceLabel,
    ...(Array.isArray(entry?.sources) ? entry.sources.map((s) => s?.label) : []),
  ].map((s) => String(s || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('de-DE')).filter(Boolean);
  if (entryLabels.includes(lower)) return true;
  if (BROKEN_TITLE_PATTERN.test(clean) || BROKEN_TITLE_WORDS.test(clean)) return true;
  return false;
}

// EU-Kommission-Presscorner bewusst nicht in FEEDS: der Feed trägt überwiegend
// englische Titel und "Factsheet"-Einträge ohne klaren Politikbezug.

// Aktives Workers-AI-Modell (Katalog: https://developers.cloudflare.com/workers-ai/models/).
// Das frühere @cf/meta/llama-3.1-8b-instruct wurde am 2026-05-30 abgeschaltet.
export const AI_MODEL = '@cf/zai-org/glm-4.7-flash';
// GLM-4.7-Flash aktiviert Reasoning standardmäßig; für kurze, quellgebundene
// Zusammenfassungen soll das Token-Budget nicht für Denk-Tokens draufgehen.
export const AI_REQUEST_OPTIONS = { chat_template_kwargs: { enable_thinking: false } };
// Längenrahmen für KI-Kurzfassungen einzelner Meldungen. Die Tageszusammenfassung
// hat eigene Regeln (DAILY_SUMMARY_PROMPT) und bleibt unverändert.
export const BRIEF_SUMMARY_MAX_SENTENCES = 4;
export const BRIEF_SUMMARY_MAX_CHARS = 600;
export const BRIEF_SUMMARY_MAX_TOKENS = 400;
export const SYSTEM_PROMPT = [
  'Du fasst politische Meldungen neutral zusammen.',
  'Strenge Regeln:',
  '- Keine Wertung.',
  '- Keine Adjektive mit Bias.',
  '- Nur Inhalte aus dem Quelltext.',
  '- Keine Zahlen erfinden.',
  '- Keine Namen erfinden.',
  '- In eigenen Worten formulieren; keine vollständigen Sätze wörtlich aus dem Quelltext übernehmen.',
  `- Schreibe ${BRIEF_SUMMARY_MAX_SENTENCES} vollständige Sätze mit insgesamt etwa 350 bis ${BRIEF_SUMMARY_MAX_CHARS} Zeichen; nur wenn der Quelltext deutlich weniger hergibt, genügen weniger Sätze. Gib nur die Sätze aus (keine Überschrift, keine Aufzählung, keine Einleitung).`,
  '- Gib alle wichtigen Informationen aus dem Quelltext wieder: wer, was, wo und wann (soweit genannt), zentrale Zahlen sowie Ziel, Hintergrund, Folgen oder Reaktionen, sofern sie im Quelltext stehen.',
  '- Jeder Satz nennt einen neuen, wichtigen Punkt; keine Wiederholungen, keine Füllsätze und keine Nebensächlichkeiten.',
  '- Deutsch.',
  '- Wenn der Quelltext zu wenig enthält: gib nur die sicher belegten Fakten aus dem Quelltext wieder und fülle nicht auf.',
].join('\n');

export const DAILY_SUMMARY_SENTENCES = 5;
export const DAILY_SUMMARY_PROMPT = [
  'Du fasst die politischen Meldungen eines Tages neutral zu einer Tageszusammenfassung zusammen.',
  'Strenge Regeln:',
  `- Genau ${DAILY_SUMMARY_SENTENCES} kurze, vollständige Sätze auf Deutsch; gib nur diese Sätze aus (keine Überschrift, keine Aufzählung, keine Einleitung).`,
  '- Die Meldungen sind nach Wichtigkeit sortiert (1 = wichtigste). Beginne mit Meldung 1 und behandle die wichtigsten Meldungen zuerst; jede Meldung höchstens einmal.',
  '- Jeder Satz nennt konkrete, in der Meldung belegte Fakten (wer, was, wo, ggf. Zahl). Keine bloßen Überschriften, Allgemeinplätze oder Füllsätze.',
  '- Nur Fakten aus den übergebenen Meldungen. Keine Namen, Orte, Organisationen, Zahlen, Ursachen, Motive oder Zusammenhänge ergänzen, die nicht ausdrücklich in der Meldung stehen.',
  '- Einschränkungen der Quelle beibehalten (z. B. „plant“, „soll“, „offenbar“); Spekulationen nicht als Tatsache formulieren.',
  '- Keine Wertung, keine Adjektive mit Bias, keine Fragen und keine Aufforderungen.',
  '- Zahlen nur nennen, wenn sie so in den Meldungen stehen; nicht runden oder umrechnen.',
  '- In eigenen Worten, präzise und grammatisch sauber formulieren; keine langen Passagen wörtlich abschreiben, keine verschachtelten Aufzählungen.',
  '- Keine Sätze, die nur allgemein sagen, dass etwas geplant, umstritten oder wichtig ist, ohne die konkrete Maßnahme zu nennen.',
].join('\n');

// Text aus einer Workers-AI-Antwort ziehen. Je nach Modell kommt entweder
// { response: "..." } (ältere Text-Generation-Modelle) oder ein OpenAI-kompatibles
// { choices: [{ message: { content: "..." } }] } zurück (z. B. GLM-4.7-Flash).
export function extractAiText(result) {
  if (!result) return '';
  if (typeof result === 'string') return result.trim();
  if (typeof result.response === 'string') return result.response.trim();
  if (Array.isArray(result.choices) && result.choices.length) {
    const content = result.choices[0]?.message?.content;
    if (typeof content === 'string') return content.trim();
    if (Array.isArray(content)) {
      return content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join(' ').trim();
    }
  }
  if (typeof result.result === 'string') return result.result.trim();
  if (Array.isArray(result.result)) return result.result.join(' ').trim();
  if (result.result && typeof result.result === 'object') return extractAiText(result.result);
  return '';
}

function decodeEntities(s = '') {
  const safeCodePoint = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num) || num < 0 || num > 0x10FFFF) return '';
    try { return String.fromCodePoint(num); } catch { return ''; }
  };
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü').replace(/&Auml;/g, 'Ä').replace(/&Ouml;/g, 'Ö').replace(/&Uuml;/g, 'Ü').replace(/&szlig;/g, 'ß')
    .replace(/&euro;/g, '€').replace(/&ndash;/g, ': ').replace(/&mdash;/g, ': ').replace(/&hellip;/g, '…')
    .replace(/&#(\d+);/g, (_, n) => safeCodePoint(n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => safeCodePoint(parseInt(n, 16)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(tag, xml) {
  const escaped = escapeRegExp(tag);
  const m = String(xml || '').match(new RegExp('<' + escaped + '[^>]*>([\\s\\S]*?)<\\/' + escaped + '>', 'i'));
  return m ? decodeEntities(m[1]) : '';
}

function pickAttr(attrs, name) {
  const m = String(attrs || '').match(new RegExp('\\b' + escapeRegExp(name) + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i'));
  return m ? decodeEntities(m[1] ?? m[2] ?? '') : '';
}

// Atom-Links stehen im Attribut href, bevorzugt mit rel="alternate".
function pickAtomLink(block) {
  let fallback = '';
  for (const m of String(block || '').matchAll(/<link\b([^>]*?)\/?>/gi)) {
    const href = pickAttr(m[1], 'href');
    if (!href) continue;
    const rel = pickAttr(m[1], 'rel').toLowerCase();
    if (rel === 'alternate') return href;
    if (!fallback) fallback = href;
  }
  return fallback || pick('link', block);
}

function extractCategories(block) {
  const categories = [];
  for (const m of String(block || '').matchAll(/<category\b([^>]*?)(?:\/>|>([\s\S]*?)<\/category>)/gi)) {
    const value = decodeEntities(m[2] || '') || pickAttr(m[1], 'term');
    if (value) categories.push(value);
  }
  return [...new Set(categories)];
}

// hib stellt der Beschreibung Ressort und Dokumenttyp voran, z. B.
// "Recht und Verbraucherschutz/KleineAnfrage". Beides steht bereits in den
// RSS-Kategorien und gehört nicht in den Meldungstext.
const HIB_DOCUMENT_TYPES = [
  'KleineAnfrage', 'Antwort', 'Gesetzentwurf', 'Beschlussempfehlung', 'Unterrichtung',
  'Bericht', 'Antrag', 'Vorlage', 'Mitteilung', 'Entschließungsantrag',
  'Änderungsantrag', 'Empfehlung', 'Stellungnahme', 'Verordnung', 'Anhörung',
];

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function stripHibResourcePrefix(text, categories = []) {
  let out = String(text || '').replace(/\s+/g, ' ').trim();
  if (!out) return out;
  const cats = (categories || []).map((c) => String(c || '').trim()).filter(Boolean);
  const ressort = cats[0] ? escapeRegExp(cats[0]) : '[^/]{2,120}?';
  const types = [...new Set([cats[1], ...HIB_DOCUMENT_TYPES].filter(Boolean))].map(escapeRegExp);
  if (!types.length) return out;
  const prefix = new RegExp(`^${ressort}\\s*\\/\\s*(?:${types.join('|')})(?=\\s|$)\\s*`, 'i');
  out = out.replace(prefix, '').trim();
  return out;
}

// Kalendertag in deutscher Ortszeit (Europe/Berlin). Feed-Zeitstempel sind oft
// in GMT; der Brief richtet sich nach dem lokalen Datum in Deutschland, nicht nach UTC.
const BERLIN_DATE_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function berlinDate(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const parts = BERLIN_DATE_FMT.formatToParts(d);
  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function berlinToday() {
  return berlinDate(new Date());
}

// Vorschau-Einträge mit Datum nach dem heutigen Tag (deutsche Ortszeit) dürfen
// noch nicht im Brief erscheinen.
export function filterFutureItems(items, today = berlinToday()) {
  return (items || []).filter((item) => !item?.date || String(item.date) <= today);
}

export function parseRss(xml) {
  const src = String(xml || '');
  const itemBlocks = [...src.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
  const entryBlocks = itemBlocks.length ? [] : [...src.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)];
  const atom = itemBlocks.length === 0 && entryBlocks.length > 0;
  const blocks = itemBlocks.length ? itemBlocks : entryBlocks;
  const items = [];
  for (const match of blocks) {
    const block = match[1];
    const title = pick('title', block);
    const link = atom ? pickAtomLink(block) : (pick('link', block) || pick('guid', block));
    const categories = extractCategories(block);
    const rawDescription = atom
      ? (pick('summary', block) || pick('content', block) || pick('description', block))
      : (pick('description', block) || pick('content:encoded', block));
    const description = stripHibResourcePrefix(rawDescription, categories);
    const pubDateRaw = atom
      ? (pick('published', block) || pick('updated', block) || pick('dc:date', block))
      : (pick('pubDate', block) || pick('dc:date', block));
    let date = '';
    if (pubDateRaw) {
      const d = new Date(pubDateRaw);
      if (!Number.isNaN(d.getTime())) date = berlinDate(d);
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

const LEADING_DATE_RE = /^\s*\d{1,2}\.\d{1,2}\.\d{4}\s*[|: -]\s*/;

export function stripDatePrefix(title) {
  return String(title || '').replace(LEADING_DATE_RE, '');
}

// Anzeigetitel ohne redundantes Datumspräfix (z. B. "18.12.2026 | "). Das
// Datum wird im Brief separat geführt; der Titel bleibt sonst unverändert.
export function cleanEntryTitle(title) {
  const raw = String(title || '').replace(/\s+/g, ' ').trim();
  const stripped = stripDatePrefix(raw).trim();
  return stripped || raw;
}

// Vergleichbarer Titel: Datumspräfixe (z. B. "18.12.2026 | ") und Satzzeichen entfernt.
export function normalizeTitle(title) {
  return stripDatePrefix(title)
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
    const urlMatch = (urlKey && byUrl.get(urlKey)) || null;
    const titleMatch = titleKey ? byTitle.get(titleKey) : null;
    // Exakte Titel nur am selben Tag oder bei fehlendem Datum zusammenführen.
    // Wiederkehrende Formate mit gleichem bereinigtem Titel an verschiedenen
    // Tagen sind eigene Ausgaben. Die URL-Zuordnung bleibt davon unberührt.
    const titleCompatible = Boolean(titleMatch) && !(item.date && titleMatch.date && item.date !== titleMatch.date);
    let existing = urlMatch || (titleCompatible ? titleMatch : null);
    if (!existing) {
      existing = out.find((o) => {
        if (item.date && o.date && item.date !== o.date) return false;
        return titlesAreNearDuplicate(item.title, o.title);
      }) || null;
    }
    if (existing) {
      existing.categories = [...new Set([...(existing.categories || []), ...(item.categories || [])])];
      if (String(item.date || '') > String(existing.date || '')) existing.date = item.date;
      if (!existing.description && item.description) existing.description = item.description;
      if (!existing.link && item.link) existing.link = item.link;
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

function entrySummaryQuality(entry = {}) {
  const summary = String(entry.summary || '').trim();
  if (!summary || normalizeTitle(summary) === normalizeTitle(entry.title)) return 0;
  if (/^workers-ai/.test(String(entry.aiMode || '')) || entry.aiDraft === true) return 2;
  return 1;
}

// Fertige Brief-Einträge deduplizieren: gleiche URL oder gleicher Titel; Quellen werden zusammengeführt.
export function dedupeEntries(entries) {
  const byUrl = new Map();
  const byTitle = new Map();
  const out = [];
  const indexEntry = (entry) => {
    for (const source of entry.sources || []) {
      const key = canonicalUrl(source?.url || '');
      if (key && !byUrl.has(key)) byUrl.set(key, entry);
    }
    const urlKey = canonicalUrl(entry.sources?.[0]?.url || '');
    if (urlKey) byUrl.set(urlKey, entry);
    const titleKey = normalizeTitle(entry.title);
    if (titleKey) byTitle.set(titleKey, entry);
  };
  for (const entry of entries || []) {
    if (!entry) continue;
    const urlKeys = (entry.sources || []).map((s) => canonicalUrl(s?.url || '')).filter(Boolean);
    const titleKey = normalizeTitle(entry.title);
    const urlMatch = (urlKeys.length && urlKeys.map((key) => byUrl.get(key)).find(Boolean)) || null;
    const titleMatch = titleKey ? byTitle.get(titleKey) : null;
    // Wie bei dedupeFeedItems: gleiche Titel an verschiedenen Tagen nicht über
    // die Titel-Map verschmelzen, damit Archiv-Ausgaben erhalten bleiben.
    const titleCompatible = Boolean(titleMatch) && !(entry.date && titleMatch.date && entry.date !== titleMatch.date);
    let existing = urlMatch || (titleCompatible ? titleMatch : null);
    if (!existing) {
      existing = out.find((o) => {
        if (entry.date && o.date && entry.date !== o.date) return false;
        return titlesAreNearDuplicate(entry.title, o.title);
      }) || null;
    }
    if (existing) {
      existing.sources = existing.sources || [];
      const seen = new Set(existing.sources.map((s) => canonicalUrl(s.url)));
      for (const s of entry.sources || []) {
        const key = canonicalUrl(s.url);
        if (key && !seen.has(key)) { existing.sources.push(s); seen.add(key); }
      }
      existing.tags = [...new Set([...(existing.tags || []), ...(entry.tags || [])])];
      if (String(entry.date || '') > String(existing.date || '')) existing.date = entry.date;
      // Beim Zusammenführen die aussagekräftigere Kurzfassung behalten
      // (KI-Fassung vor Auszug, Auszug vor reiner Titelwiederholung).
      if (entrySummaryQuality(entry) > entrySummaryQuality(existing)) {
        if (entry.summary) existing.summary = entry.summary;
        if (entry.what) existing.what = entry.what;
        if (entry.status) existing.status = entry.status;
        if (entry.aiMode) existing.aiMode = entry.aiMode;
        if (entry.aiDraft !== undefined) existing.aiDraft = entry.aiDraft;
        if (entry.category) existing.category = entry.category;
        if (entry.why && !existing.why) existing.why = entry.why;
      } else if (entry.why && !existing.why) {
        existing.why = entry.why;
      }
      indexEntry(existing);
      continue;
    }
    out.push(entry);
    indexEntry(entry);
  }
  return out;
}

function splitSentences(text) {
  const safe = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b(\d{1,3})\./g, '$1<dot>')
    .replace(/\b(z\.\s*B|u\.\s*a|Nr|Dr|Prof|Abs|Art|bzw|ca|vgl)\./gi, '$1<dot>');
  return safe
    .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9"\(])/)
    .map((s) => s.replace(/<dot>/g, '.').trim())
    .filter(Boolean);
}

function clampToSentences(text, max = BRIEF_SUMMARY_MAX_SENTENCES, maxChars = BRIEF_SUMMARY_MAX_CHARS) {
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

// Sichere Begrenzung für Zahlen aus Umgebungsvariablen oder Konfiguration.
// Ungültige Werte fallen auf den Standard zurück. So erzeugt ein fehlerhafter
// Wert keine leere Auswahl (NaN als Obergrenze) und keine unbegrenzten Mengen.
export function parseBoundedInt(value, fallback, { min = 1, max = 500 } = {}) {
  const parsed = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isFinite(parsed)) return fallback;
  const lower = Math.min(min, max);
  const upper = Math.max(min, max);
  return Math.min(upper, Math.max(lower, parsed));
}

function normalizeForMatch(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function extractNumbers(text) {
  const matches = String(text || '').match(/\b\d{1,3}(?:[.\s]\d{3})*(?:,\d+)?|\b\d+(?:[.,]\d+)?\b/g) || [];
  return [...new Set(matches.map((m) => m.trim()).filter(Boolean))];
}

// Häufige Funktionswörter (Artikel, Pronomen, Konjunktionen, Adverbien), die
// am Satzanfang großgeschrieben werden, aber keine Namen oder Begriffe sind.
const NAME_STOPWORDS = new Set(`der die das den dem des ein eine einen einem einer eines
dieser diese dieses diesen diesem jener jene jenes jenen jenem dies
er sie es wir ihr ich man wer was welche welcher welches welchen welchem
damit dazu dabei davon dagegen dafür daher deshalb deswegen dennoch allerdings jedoch
daraufhin gleichzeitig zusätzlich zuvor zugleich inzwischen mittlerweile trotzdem dennoch
aber oder und sondern auch somit zudem außerdem ferner hingegen während weil dass wenn als wie wo wann warum
im am an auf aus bei mit von vom zu zum zur in ist sind war waren wird werden wurde wurden
hat haben hatte hatten kann können soll sollen muss müssen darf dürfen will wollen
nach über unter vor durch für gegen ohne um ab bis seit trotz wegen
beim ins ans aufs durchs übers ums
alle allen aller alles einige einigen einiger mehrere mehreren meisten viele vielen wenige wenigen beide beiden
erste erster erstes ersten erstem zweite zweiter zweites zweiten dritte dritter drittes dritten vierte fünfte letzte letzter letztes letzten
nun jetzt heute gestern morgen dort hier da dann also etwa rund
januar februar märz april mai juni juli august september oktober november dezember
montag dienstag mittwoch donnerstag freitag samstag sonntag
mal anfang ende mitte`.split(/\s+/).filter(Boolean).map((word) => normalizeWord(word)));

function foldGerman(value) {
  return String(value || '').toLowerCase()
    .replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
}

function normalizeWord(value) {
  return foldGerman(value).replace(/[^a-z0-9]/g, '');
}

function sourceWordSet(text) {
  const set = new Set();
  for (const m of String(text || '').matchAll(/[\p{L}\p{N}]+/gu)) {
    const word = normalizeWord(m[0]);
    if (word) set.add(word);
  }
  return set;
}

// Grobe deutsche Stammform, damit Flexionen (Reform/Reformen, Antrag/Anträge,
// Verfügung/verfügen) nicht als erfundene Begriffe gelten.
function germanStem(word) {
  for (const suffix of ['ungen', 'ung', 'heiten', 'heit', 'keiten', 'keit', 'schaften', 'schaft', 'nisse', 'nis', 'tumer', 'tum', 'tionen', 'tion', 'itaten', 'itat', 'ismus', 'innen', 'in', 'ern', 'en', 'er', 'es', 'em', 'e', 'n', 's']) {
    if (word.length - suffix.length >= 4 && word.endsWith(suffix)) return word.slice(0, -suffix.length);
  }
  return word;
}

// Signifikante Titel-Tokens (gestemmt) für Near-Duplicate-Erkennung.
function titleSimilarityTokens(title) {
  const out = new Set();
  const numbers = new Set();
  for (const m of String(title || '').matchAll(/[\p{L}\p{N}]+/gu)) {
    const raw = String(m[0] || '');
    if (/^\d+$/.test(raw)) {
      numbers.add(raw);
      continue;
    }
    const word = normalizeWord(raw);
    if (!word || word.length < 3) continue;
    if (NAME_STOPWORDS.has(word)) continue;
    out.add(germanStem(word));
  }
  return { tokens: out, numbers };
}

// Nahe Duplikate erkennen: gleiche Meldung, anders formuliert/andere Quelle.
// Konservativ: braucht entweder mehrere gemeinsame Kerntokens oder sehr hohe
// Überlappung bei langen Kerntokens. Unterschiedliche Zahlensets (z. B. andere
// Jahreszahl/Ergänzungsnummer) blockieren den Merge.
export function titlesAreNearDuplicate(a, b) {
  const aa = titleSimilarityTokens(a);
  const bb = titleSimilarityTokens(b);
  const ta = aa.tokens;
  const tb = bb.tokens;
  if (ta.size < 2 || tb.size < 2) return false;
  if (aa.numbers.size && bb.numbers.size) {
    const na = [...aa.numbers].sort().join(',');
    const nb = [...bb.numbers].sort().join(',');
    if (na !== nb) return false;
  }
  let shared = 0;
  let sharedLong = 0;
  for (const t of ta) {
    if (!tb.has(t)) continue;
    shared++;
    if (t.length >= 6) sharedLong++;
  }
  const minSize = Math.min(ta.size, tb.size);
  const overlap = shared / minSize;
  const strongOverlap = shared >= 4 && sharedLong >= 2 && overlap >= 0.6;
  const verySimilar = shared >= 3 && sharedLong >= 3 && overlap >= 0.75;
  return strongOverlap || verySimilar;
}

// Häufige Sachbegriffe aus Politik und Verwaltung. Die KI soll in eigenen Worten
// formulieren; solche Wörter müssen daher nicht wörtlich im kurzen Quelltext
// stehen. Erfundene Eigennamen (Personen, Orte, Organisationen) bleiben auffällig.
const GENERIC_TERMS_RAW = `bund bundestag bundesregierung bundesrepublik deutschland berlin
gesetz gesetzentwurf antrag fraktion koalition ausschuss regierung ministerium minister kanzler
parlament abgeordneter opposition partei wahl reform regelung aufhebung antwort geld ablauf bereich
milliarde million vorjahr jahr monat tag land stadt gemeinde burger mensch unternehmen wirtschaft
energie sicherheit verteidigung bildung gesundheit pflege rente steuer haushalt miete wohnung asyl
migration umwelt klima verkehr digitalisierung forschung beschluss abstimmung debatte meldung quelle
recht export abfall sache thema themen punkt punkte frage fragen angabe angaben kabinett bürgermeister
plan plane pläne plaene vorhaben
ministerpräsident präsident präsidentin kommunen gemeinden länder
ziel ziele zweck absicht maßnahme maßnahmen aktion aktionen schritt schritte fortschritt fortschritte
anstieg zunahme rückgang vergleich höhe anzahl zahl zahlen gruppe gruppen reihe teil teile
teilnehmer teilnehmerin teilnehmern jugendliche jugendlicher jugendlichen politik
bericht berichte aussage aussagen rede reden artikel artikel text texte projekt projekte programm
programme konflikt konflikte wendepunkt stillstand wandel rückkehr kraft kräfte streitkräfte
region regionen raum lage situation zustand umstand umstände zeit zeiten
potenzial potential chance chancen möglichkeit möglichkeiten fortgang entwicklung veränderung
nummern nummer vorfälle vorfall
problem probleme lösung lösungen vorschlag vorschläge kritik forderung forderungen
entscheidung entscheidungen stellungnahme stellungnahmen begründung begründungen
finanzierung unterstützung förderung investition investitionen wachstum
kosten ausgaben einnahmen gewinn gewinne erlöse preise strom strommarkt strompreise
arbeit arbeitsplätze arbeitsmarkt job jobs beruf berufe ausbildung schule schulen
krankenhaus krankenhäuser krankenkasse krankenkassen versorgung
mobilität e-auto e-autos auto autos nutzer nutzerin nutzern fahrzeug fahrzeuge
militär bundeswehr armee waffen rüstung rüstungsexporte exporte angriff krieg krise
verordnung richtlinie gesetze regeln regelungen
bürger bürgerin bürgerinnen menschen städte landkreis landkreise
flüchtlinge abschiebung einwanderung
wohnungen immobilien bau wohnungsbau
alkohol alkoholmissbrauch prävention werbung tabak
inselstaat metropole gemeindevertretung amtsinhaberin amtsinhaber ratsmitglieder ratsmitglied ratsmitgliedern
artikelserie berichterstatter pausen abschnitt alttextilien kleidung textilien recycling
sorge angst hoffnung ungewissheit normalität zusammenhalt
union usa us eu un nato europa
frankreich italien spanien polen österreich schweiz niederlande belgien luxemburg
dänemark schweden norwegen finnland irland großbritannien vereinigtes königreich
tschechien slowakei ungarn slowenien kroatien griechenland portugal
russland ukraine china japan indien türkei israel iran irak syrien libanon ägypten
afrika asien amerika südamerika kuba eswatini litauen lettland estland rumänien
baden württemberg nordrhein westfalen rheinland pfalz hessen sachsen thüringen
brandenburg bremen hamburg saarland schleswig holstein mecklenburg vorpommern niedersachsen bayern`;
const GENERIC_TERMS = new Set(GENERIC_TERMS_RAW.split(/\s+/).filter(Boolean).flatMap((w) => {
  const norm = normalizeWord(w);
  return norm ? [norm, germanStem(norm)] : [];
}));

function genericTermIsGrounded(word, stem) {
  return GENERIC_TERMS.has(word) || GENERIC_TERMS.has(stem);
}

// Einzelner Wortbestandteil eines Kompositums: exakt, im Quelltext enthalten,
// als Wortstamm oder als allgemeiner Sachbegriff.
function wordPartIsGrounded(part, sourceWords, sourceStems) {
  const word = normalizeWord(part);
  if (word.length <= 2) return true;
  const stem = germanStem(word);
  if (sourceWords.has(word) || sourceStems.has(stem) || genericTermIsGrounded(word, stem)) return true;
  for (const sourceWord of sourceWords) {
    if (sourceWord.length < 4) continue;
    if (sourceWord.startsWith(word) || (word.length >= 4 && word.startsWith(sourceWord))) return true;
  }
  return false;
}

// Komposita wie Rechtsausschuss, Bundesgesetz oder Milliardenbereich dürfen aus
// belegten/allgemeinen Bestandteilen zusammengesetzt sein (inkl. Fugen-s/es).
function compoundIsGrounded(word, sourceWords, sourceStems) {
  if (word.length < 8) return false;
  for (let i = 4; i <= word.length - 4; i++) {
    const left = word.slice(0, i);
    if (!wordPartIsGrounded(left, sourceWords, sourceStems)) continue;
    const right = word.slice(i);
    const candidates = [right];
    if (/^(?:es|en|s|n)/.test(right)) candidates.push(right.slice(1));
    if (/^(?:es|en)/.test(right)) candidates.push(right.slice(2));
    for (const candidate of candidates) {
      if (candidate.length >= 3 && wordPartIsGrounded(candidate, sourceWords, sourceStems)) return true;
    }
  }
  return false;
}

// Prüft einen großgeschriebenen Begriff tolerant gegen den Quelltext:
// exakt, flektiert, als Kompositum oder als gängige Wortbildung. Erfundene
// Eigennamen (Personen, Orte, Organisationen) bleiben weiterhin auffällig.
function nameTokenIsGrounded(token, sourceWords, sourceStems) {
  const word = normalizeWord(token);
  if (!word || NAME_STOPWORDS.has(word)) return true;
  if (sourceWords.has(word)) return true;
  const stem = germanStem(word);
  if (sourceStems.has(stem)) return true;
  if (genericTermIsGrounded(word, stem)) return true;
  if (word.length <= 2) return false;
  for (const sourceWord of sourceWords) {
    if (sourceWord.length < 4) continue;
    if (sourceWord.startsWith(stem) || (stem.length >= 5 && stem.startsWith(sourceWord) && sourceWord.length >= 4)) return true;
    if (word.startsWith(sourceWord) || word.endsWith(sourceWord) || stem.endsWith(sourceWord)) return true;
    if ((word.length >= 5 && sourceWord.endsWith(word)) || (stem.length >= 5 && sourceWord.endsWith(stem))) return true;
  }
  // Geläufige deutsche Nominalisierungen/Plurale sind keine Eigennamen.
  if (/(?:ung|heit|keit|schaft|nis|tum|tion|itat|ismus|ik|ur|enz|anz|chen|lein|en)$/.test(word) && word.length >= 7) return true;
  if (/s$/.test(word) && word.length >= 5) return true;
  // Abgeleitete Adjektive/Adverbien (z. B. zusätzlich, gleichzeitig, jugendliche)
  // sind ebenfalls keine erfundenen Eigennamen. Die Mindestlänge hält kurze
  // Nachnamen wie "Ludwig" aus diesem Muster heraus.
  if (word.length >= 7 && /(?:ig|ige|iger|igen|iges|lich|liche|licher|lichen|liches|isch|ische|ischer|ischen|isches|bar|bare|barer|baren|bares|sam|same|samer|samen|sames|los|lose|loser|losen|loses|massig|weise)$/.test(word)) return true;
  // Lange gemeinsame Wortstämme bei Komposita (z. B. Milliardenbereich/Milliardenbetrag).
  for (const sourceWord of sourceWords) {
    if (sourceWord.length < 8) continue;
    if (word.startsWith(sourceWord.slice(0, 8))) return true;
  }
  if (compoundIsGrounded(word, sourceWords, sourceStems)) return true;
  return false;
}

function extractNameCandidates(text) {
  const out = [];
  const seen = new Set();
  const re = /\b[\p{Lu}][\p{L}\p{N}\p{M}'’-]*/gu;
  for (const m of String(text || '').matchAll(re)) {
    const token = m[0].replace(/['’-]+$/g, '');
    if (!token) continue;
    const normalized = normalizeWord(token);
    if (!normalized || NAME_STOPWORDS.has(normalized)) continue;
    const key = `${m.index}:${token}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ token, start: m.index, end: m.index + m[0].length });
  }
  return out;
}

// Ob ein Nachbar-Token wirklich im Quelltext belegt ist (nicht nur allgemein).
// Dient nur der toleranten Zuordnung eines Vornamens vor einem belegten Namen,
// z. B. "Donald Trump", wenn die Quelle nur "Trump" nennt.
function strongSourceMatch(token, sourceWords, sourceStems) {
  const word = normalizeWord(token);
  if (!word || word.length < 3) return false;
  if (sourceWords.has(word)) return true;
  return sourceStems.has(germanStem(word));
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
  const numbers = numbersAreGrounded(summary, sourceText);
  if (!numbers.ok) return { ok: false, reason: `Zahl nicht im Quelltext: ${numbers.number}` };
  const sourceWords = sourceWordSet(sourceText);
  const sourceStems = new Set([...sourceWords].map(germanStem));
  const candidates = extractNameCandidates(summary);
  const text = String(summary || '');
  for (let index = 0; index < candidates.length; index++) {
    const candidate = candidates[index];
    // Bindestrich-Komposita (E-Auto-Nutzer, US-Präsident) getrennt prüfen:
    // jeder Bestandteil muss im Quelltext belegt oder ein allgemeiner Begriff sein.
    const parts = candidate.token.split(/[-: : /]/).map((part) => part.trim()).filter(Boolean);
    const checkParts = parts.length > 1 ? parts : [candidate.token];
    let failingPart = '';
    for (const part of checkParts) {
      if (!nameTokenIsGrounded(part, sourceWords, sourceStems)) {
        failingPart = part;
        break;
      }
    }
    if (!failingPart) continue;
    // Vorname vor einem im Quelltext belegten Nachnamen (z. B. "Donald Trump",
    // wenn die Quelle nur "Trump" nennt) ist tolerierbar. Titelwörter davor
    // oder ein Name ohne belegten Nachbarn bleiben auffällig.
    const next = candidates[index + 1];
    const adjacentSpace = next && /^[ \t]+$/.test(text.slice(candidate.end, next.start));
    if (parts.length === 1 && adjacentSpace && strongSourceMatch(next.token, sourceWords, sourceStems)) continue;
    return { ok: false, reason: `Name/Begriff nicht im Quelltext: ${failingPart}` };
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
function hasCopiedSpan(summary, sourceText, minWords = 12) {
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

// Strengere Prüfung für ganze Meldungskurzfassungen: Eine kurze wörtliche
// Übernahme ist bei faktenreichen Sätzen unvermeidbar. Verworfen wird erst,
// wenn ein sehr langer Block (ab maxWords) oder ein Großteil der Kurzfassung
// (ab maxShare) wörtlich aus der Quelle stammt.
function hasExcessiveCopiedSpan(summary, sourceText, { minWords = 12, maxWords = 24, maxShare = 0.5 } = {}) {
  const s = normalizeForMatch(summary).toLowerCase();
  const src = normalizeForMatch(sourceText).toLowerCase();
  if (!s || !src) return false;
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length < minWords) return false;
  let longest = 0;
  for (let i = 0; i < words.length; i++) {
    for (let j = words.length; j - i > longest; j--) {
      if (src.includes(words.slice(i, j).join(' '))) {
        longest = j - i;
        break;
      }
    }
  }
  if (longest < minWords) return false;
  return longest >= maxWords || (longest / words.length) >= maxShare;
}

// Entfernt Listen-Nummerierung, Aufzählungszeichen und Markdown aus der KI-Antwort.
function cleanSummaryText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-: •*]|\d{1,2}[.)])\s+/, ''))
    .join(' ')
    .replace(/^\s*(?:hier (?:ist|sind)[^:]*:|zusammenfassung[^:]*:)\s*/i, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const META_SENTENCE = /^(hier (?:ist|sind|folgt)|zusammenfassung\b|zusammenfassend\b|im folgenden\b|die (?:folgende|folgenden|wichtigsten)\b|insgesamt\b|abschließend\b)/i;
const QUESTION_SENTENCE = /\?\s*$/;
const DAILY_SUMMARY_MAX_SENTENCE_CHARS = 280;
const DAILY_SUMMARY_COPY_MIN_WORDS = 14;

// 5-Satz-Zusammenfassung: Sätze mit nicht belegten Zahlen/Namen/Begriffen,
// Fragen, überlange Sätze oder lange wörtliche Passagen werden verworfen.


// Ein inhaltlich leerer Satz enthält nur einen Ansage-Rahmen
// ("Der Sprecher der Bundesregierung teilt mit.", "Nach Angaben des Sprechers.")
// ohne eigenen Sachgehalt. Solche Sätze dürfen weder als Kurzfassung einzelner
// Meldungen noch in der Tageszusammenfassung landen.
const CONTENTLESS_FRAME = /^(?:es wird (?:berichtet|gemeldet)|nach\s+angaben(?:\s+(?:von|aus|dem|der|des|die|das)\s+[\p{L}ÄÖÜÜß-]+)?)\s*[:.!?]?\s*$/iu;
const CONTENTLESS_ANNOUNCEMENT = /^(?:der|die|das|ein|eine|diesen|diese|diesem)\s+(?:[\p{L}ÄÖÜÜß-]+\s*,?\s*){1,8}?(?:teilt\s+mit|sagt|sagte|erklärt|erklärte|berichtet|mitteilt)\s*[:.!?]?\s*$/iu;

export function isContentlessSentence(sentence) {
  const s = String(sentence || '').trim();
  if (!s) return false;
  return CONTENTLESS_FRAME.test(s) || CONTENTLESS_ANNOUNCEMENT.test(s);
}

// Prüft ob eine Kurzfassung valide ist (mind. 2 Sätze, keine reinen Meta-Formulierungen, kein
// Doppelpunkt-Ende, kein inhaltlich leerer Platzhalter-Satz)
function isValidBriefSummary(text) {
  const s = String(text || '').trim();
  if (!s) return { ok: false, reason: 'Leer' };
  if (/:$/.test(s)) return { ok: false, reason: 'Endet mit Doppelpunkt' };
  if (isContentlessSentence(s)) return { ok: false, reason: 'Platzhalter ohne Inhalt' };
  const metaOnly = /^(es wird (berichtet|gemeldet)|der sprecher teilte mit|nach Angaben)/i.test(s);
  const hasFact = /\b\d[\d.,%]*\b|(beschlossen|zugestimmt|abgestimmt|verabschiedet|reformiert|erhöht|gesenkt)/i.test(s);
  if (metaOnly && !hasFact) return { ok: false, reason: 'Keine Tatsache' };
  if (metaOnly && hasFact) return { ok: true, reason: '' };
  const sentenceCount = (s.match(/[.!?](\s|$)/g) || []).length;
  if (sentenceCount < 2) return { ok: false, reason: 'Zu wenige Sätze' };
  return { ok: true, reason: '' };
}
export function validateDailySummary(text, items, max = DAILY_SUMMARY_SENTENCES) {
  const list = items || [];
  // Das Datum gehört zum Tageskontext (z. B. "23. Dezember"), nicht zu den erfundenen Zahlen.
  const corpus = [
    list[0]?.date || '',
    ...list.map((it) => `${it.title || ''} ${it.summary || ''}${it.what && it.what !== it.summary ? ` ${it.what}` : ''}`),
  ].join(' ');
  const kept = [];
  const dropped = [];
  const seen = new Set();
  for (const sentence of splitSentences(text)) {
    if (kept.length >= max) break;
    if (META_SENTENCE.test(sentence)) { dropped.push({ sentence, reason: 'Meta-Satz' }); continue; }
    if (isContentlessSentence(sentence)) { dropped.push({ sentence, reason: 'Platzhalter ohne Inhalt' }); continue; }
    if (QUESTION_SENTENCE.test(sentence)) { dropped.push({ sentence, reason: 'Frage statt Aussage' }); continue; }
    if (sentence.length > DAILY_SUMMARY_MAX_SENTENCE_CHARS) {
      dropped.push({ sentence, reason: `Satz zu lang (${sentence.length} Zeichen)` });
      continue;
    }
    const key = sentence.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (seen.has(key)) { dropped.push({ sentence, reason: 'Dopplung' }); continue; }
    const numberCheck = numbersAreGrounded(sentence, corpus);
    if (!numberCheck.ok) {
      dropped.push({ sentence, reason: `Zahl nicht in den Quellen: ${numberCheck.number}` });
      continue;
    }
    const groundedCheck = summaryIsGrounded(sentence, corpus);
    if (!groundedCheck.ok) {
      const missing = String(groundedCheck.reason || '').replace(/^.*?:\s*/, '');
      dropped.push({ sentence, reason: `Name/Begriff nicht in den Quellen: ${missing}` });
      continue;
    }
    const wordCount = sentence.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount >= DAILY_SUMMARY_COPY_MIN_WORDS && hasCopiedSpan(sentence, corpus, DAILY_SUMMARY_COPY_MIN_WORDS)) {
      dropped.push({ sentence, reason: 'Wörtliche Passage aus den Quellen' });
      continue;
    }
    kept.push(sentence); seen.add(key);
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

// Top-Auswahl: nur auswählbare Einträge, höchstens eine Kleine Anfrage unter
// den ersten drei Plätzen.
export function topEntries(entries, n = 3) {
  const out = [];
  let anfragenInTop3 = 0;
  for (const entry of rankEntries(entries)) {
    if (out.length >= n) break;
    if (!isSelectableEntry(entry)) continue;
    if (effectiveCategory(entry) === 'kleine-anfrage' && out.length < 3) {
      if (anfragenInTop3 >= 1) continue;
      anfragenInTop3++;
    }
    out.push(entry);
  }
  return out;
}

// Inhaltswörter eines Satzes für den Abgleich mit seiner Meldung: normalisiert,
// gestemmt und ohne Funktionswörter.
function summaryContentWords(text) {
  const set = new Set();
  for (const m of String(text || '').matchAll(/[\p{L}\p{N}]+/gu)) {
    const word = normalizeWord(m[0]);
    if (!word || word.length < 4) continue;
    if (NAME_STOPWORDS.has(word)) continue;
    set.add(germanStem(word));
  }
  return set;
}

// Ordnet einen Zusammenfassungssatz der wahrscheinlichsten Meldung zu.
// Genutzt, damit jeder Punkt in "Das Wichtigste" auf seine Meldung verlinkt.
// Die Überlappung läuft über gestemmte Inhaltswörter aus Titel und Kurzfassung.
// Rückgabe: { entry, ratio, titleHits, score } oder null unter der Schwelle.
export function matchSummarySentenceEntry(sentence, entries, { minRatio = 0.45 } = {}) {
  const sentenceWords = summaryContentWords(sentence);
  const list = Array.isArray(entries) ? entries.filter(Boolean) : [];
  if (!sentenceWords.size || !list.length) return null;
  let best = null;
  for (const entry of list) {
    const titleWords = summaryContentWords(entry.title);
    const bodyWords = summaryContentWords(`${entry.title || ''} ${entryText(entry)}`);
    let hits = 0;
    let titleHits = 0;
    for (const word of sentenceWords) {
      if (bodyWords.has(word)) hits += 1;
      if (titleWords.has(word)) titleHits += 1;
    }
    const ratio = hits / sentenceWords.size;
    // Titeltreffer geben einen kleinen Bonus, damit bei gleichem Anteil die
    // Meldung mit dem passenden Titel gewinnt.
    const score = ratio + Math.min(titleHits, 4) * 0.03;
    if (!best || score > best.score) best = { entry, ratio, titleHits, score };
  }
  if (!best || best.ratio < minRatio) return null;
  return best;
}

// Pro Tag höchstens maxPerDay Einträge (nach Relevanz), damit ein Tag die Auswahl nicht dominiert.
export function limitEntriesPerDay(entries, maxPerDay = 8) {
  const counts = new Map();
  const out = [];
  for (const entry of rankEntries(entries)) {
    if (!isSelectableEntry(entry)) continue;
    const day = entry.date || '';
    const n = counts.get(day) || 0;
    if (n >= maxPerDay) continue;
    counts.set(day, n + 1);
    out.push(entry);
  }
  return out;
}

// Tagesauswahl mit Quellenvielfalt: offizielle Meldungen bleiben nach Relevanz
// vorn, einzelne Quellen werden gedeckelt, und Medienmeldungen unterschiedlicher
// Häuser kommen zum Zug statt nur als niedrig bewertete "Meldung" unterzugehen.
const DAY_INSTITUTION_CAPS = { bundestag: 3, bundesregierung: 2, bundesrat: 1, destatis: 1, 'eu-kommission': 1, tagesschau: 1 };
const DAY_SOURCE_CAP = 2;
const DAY_MEDIA_MAX = 4;
const DAY_MEDIA_MIN = 2;

function linkHost(url) {
  try { return new URL(String(url)).hostname.replace(/^www\d*\./, ''); } catch { return ''; }
}

function daySourceInfo(item = {}) {
  const feed = item.feed || {};
  const tags = (item.tags || []).map((t) => String(t).toLowerCase());
  let institution = String(feed.institution || item.institution || '').toLowerCase();
  if (!institution) {
    if (tags.includes('bundestag')) institution = 'bundestag';
    else if (tags.includes('bundesregierung')) institution = 'bundesregierung';
    else if (tags.includes('bundesrat')) institution = 'bundesrat';
    else if (tags.includes('tagesschau')) institution = 'tagesschau';
    else if (tags.includes('destatis')) institution = 'destatis';
  }
  const isMedia = institution === 'medien' || institution === 'tagesschau';
  const outlet = String(
    feed.tag || item.tag || item.sourceLabel || feed.sourceLabel
    || linkHost(item.link || item.sources?.[0]?.url || '') || institution || 'unbekannt'
  ).toLowerCase();
  return { institution: institution || 'sonstige', isMedia, outlet };
}

export function selectDiverseDayItems(items, maxPerDay = 8) {
  const ranked = rankEntries(Array.isArray(items) ? items : []).filter((item) => isSelectableEntry(item));
  if (maxPerDay <= 0 || !ranked.length) return [];
  const mediaCap = Math.min(DAY_MEDIA_MAX, Math.max(1, maxPerDay - 1));
  const mediaMin = maxPerDay >= 4 ? Math.min(DAY_MEDIA_MIN, mediaCap) : 0;
  const picked = new Set();
  const outletCounts = new Map();
  const institutionCounts = new Map();
  let mediaCount = 0;

  const info = (item) => daySourceInfo(item);
  const canAdd = (item) => {
    const { institution, isMedia, outlet } = info(item);
    if (isMedia) {
      if (mediaCount >= mediaCap) return false;
      return !outletCounts.get(outlet);
    }
    const cap = DAY_INSTITUTION_CAPS[institution] ?? DAY_SOURCE_CAP;
    return (institutionCounts.get(institution) || 0) < cap;
  };
  const add = (item) => {
    const { institution, isMedia, outlet } = info(item);
    picked.add(item);
    if (isMedia) {
      mediaCount++;
      outletCounts.set(outlet, (outletCounts.get(outlet) || 0) + 1);
    } else {
      institutionCounts.set(institution, (institutionCounts.get(institution) || 0) + 1);
    }
  };
  const remove = (item) => {
    const { institution, isMedia, outlet } = info(item);
    picked.delete(item);
    if (isMedia) {
      mediaCount--;
      outletCounts.set(outlet, Math.max(0, (outletCounts.get(outlet) || 0) - 1));
    } else {
      institutionCounts.set(institution, Math.max(0, (institutionCounts.get(institution) || 0) - 1));
    }
  };

  for (const item of ranked) {
    if (picked.size >= maxPerDay) break;
    if (canAdd(item)) add(item);
  }

  // Mindestanteil Medien sichern: dafür die niedrigstplatzierten Nicht-Medien-Meldungen ersetzen.
  if (mediaCount < mediaMin) {
    for (const candidate of ranked) {
      if (mediaCount >= mediaMin) break;
      if (picked.has(candidate) || !canAdd(candidate)) continue;
      let victim = null;
      for (let i = ranked.length - 1; i >= 0; i--) {
        const it = ranked[i];
        if (picked.has(it) && !info(it).isMedia) { victim = it; break; }
      }
      if (!victim) break;
      remove(victim);
      add(candidate);
    }
  }

  return ranked.filter((item) => picked.has(item));
}

// Tag für die 5-Satz-Zusammenfassung: neuester Tag mit genug Meldungen, sonst der Tag mit den meisten.
export function pickSummaryDate(items, minItems = 3) {
  const counts = new Map();
  for (const it of items || []) {
    if (!it?.date) continue;
    counts.set(it.date, (counts.get(it.date) || 0) + 1);
  }
  const dates = [...counts.keys()].sort((a, b) => String(b).localeCompare(String(a)));
  for (const date of dates) if (counts.get(date) >= minItems) return date;
  if (dates.length) {
    return dates.slice().sort((a, b) => counts.get(b) - counts.get(a) || String(b).localeCompare(String(a)))[0];
  }
  return '';
}

// Zu erzeugende Tageszusammenfassungen: immer der automatisch gewählte Tag und
// zusätzlich ein angeforderter Tag ("today" oder YYYY-MM-DD, z. B. bei manuellem
// Lauf). So wird die heutige Zusammenfassung neu erzeugt, ohne dass ein nächtlicher
// Lauf den noch vollen Vortag verliert.
export function summaryDatesFor(items, requested = '', { today = berlinToday(), minItems = 3 } = {}) {
  const dates = [];
  const auto = pickSummaryDate(items, minItems);
  if (auto) dates.push(auto);
  const req = String(requested || '').trim();
  let forced = '';
  if (req === 'today') forced = today;
  else if (/^\d{4}-\d{2}-\d{2}$/.test(req)) forced = req;
  if (forced && !dates.includes(forced)) dates.push(forced);
  return dates;
}

const DAILY_SUMMARY_CATEGORY_LABELS = {
  abstimmung: 'Abstimmung',
  gesetz: 'Gesetz',
  regierung: 'Regierung',
  debatte: 'Debatte',
  'kleine-anfrage': 'Kleine Anfrage',
  meldung: 'Meldung',
  termine: 'Termin',
};

function dailySummaryLines(items) {
  // Nach Relevanz sortieren, damit Meldung 1 die wichtigste ist :  unabhängig
  // von der Reihenfolge, in der die Einträge übergeben wurden.
  const ranked = rankEntries(items || []);
  const date = ranked[0]?.date || items?.[0]?.date || 'ohne Datum';
  const lines = ranked.map((it, i) => {
    const source = it.sources?.[0]?.label || it.sourceLabel || '';
    const summary = it.summary && normalizeTitle(it.summary) !== normalizeTitle(it.title) ? ` :  ${it.summary}` : '';
    const category = DAILY_SUMMARY_CATEGORY_LABELS[effectiveCategory(it)] || 'Meldung';
    return `${i + 1}. [${category}] ${it.title || ''}${summary}${source ? ` (Quelle: ${source})` : ''}`;
  });
  return { ranked, date, lines };
}

export function buildDailySummaryPrompt(items) {
  const { date, lines } = dailySummaryLines(items);
  return {
    system: DAILY_SUMMARY_PROMPT,
    user: `Meldungen des Tages (${date}), nach Wichtigkeit sortiert (1 = wichtigste):\n${lines.join('\n')}\n\nFasse ausschließlich diese Meldungen in genau ${DAILY_SUMMARY_SENTENCES} kurzen Sätzen zusammen. Beginne mit Meldung 1 und bleibe bei den belegten Fakten.`,
  };
}

// Nacharbeit, wenn die Prüfung Sätze verworfen hat: nennt bereits akzeptierte
// und verworfene Sätze mit Grund und fordert nur die noch fehlenden Sätze an.
export function buildDailySummaryRepairPrompt(items, { kept = [], dropped = [], missing = DAILY_SUMMARY_SENTENCES } = {}) {
  const { date, lines } = dailySummaryLines(items);
  const need = Math.max(1, Math.min(Number(missing) || DAILY_SUMMARY_SENTENCES, DAILY_SUMMARY_SENTENCES));
  const accepted = (kept || []).length
    ? `Bereits akzeptierte Sätze (nicht wiederholen):\n${kept.map((sentence) => `- ${sentence}`).join('\n')}`
    : 'Noch kein Satz wurde akzeptiert.';
  const rejected = (dropped || []).length
    ? `Verworfene Sätze (nicht erneut verwenden, Ursache beheben):\n${dropped.map((item) => `- ${item.sentence} (Grund: ${item.reason || 'nicht belegt'})`).join('\n')}`
    : '';
  return {
    system: DAILY_SUMMARY_PROMPT,
    user: `Meldungen des Tages (${date}), nach Wichtigkeit sortiert (1 = wichtigste):\n${lines.join('\n')}\n\n${accepted}${rejected ? `\n\n${rejected}` : ''}\n\nSchreibe genau ${need} neue, kurze, vollständige Sätze auf Deutsch, die ausschließlich durch die obigen Meldungen belegt sind. Wiederhole keine bereits akzeptierten Sätze und verwende keine verworfenen Formulierungen. Gib nur die ${need} Sätze aus.`,
  };
}

// Ergebnis der Tageszusammenfassung: KI-Text (geprüft) oder drei Top-Titel als Ersatz.
export function finalizeDailySummary(text, items) {
  const list = items || [];
  const date = list[0]?.date || berlinToday();
  const top = topEntries(list, 3).map((e) => ({ id: e.id, title: e.title, url: e.sources?.[0]?.url || '' }));
  const fallback = {
    date,
    kind: 'top-titles',
    ai: false,
    label: 'Ohne KI :  Top-Meldungen',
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

// Ergänzt eine Tageszusammenfassung um geprüfte Sätze aus einem Nacharbeits-Lauf.
// Bereits akzeptierte Sätze bleiben erhalten; neue Sätze werden genauso streng
// validiert und gegen Dopplungen abgeglichen.
export function extendDailySummary(summary, repairText, items, max = DAILY_SUMMARY_SENTENCES) {
  const list = items || [];
  const prior = summary || {};
  const base = prior.ai && Array.isArray(prior.sentences) ? prior.sentences.slice(0, max) : [];
  const seen = new Set(base.map((sentence) => normalizeTitle(sentence)));
  const remaining = Math.max(0, max - base.length);
  const repairDropped = [];
  const added = [];
  if (remaining > 0) {
    const { kept, dropped } = validateDailySummary(cleanSummaryText(repairText), list, remaining);
    repairDropped.push(...dropped);
    for (const sentence of kept) {
      const key = normalizeTitle(sentence);
      if (!key || seen.has(key)) {
        repairDropped.push({ sentence, reason: 'Dopplung' });
        continue;
      }
      seen.add(key);
      added.push(sentence);
      if (base.length + added.length >= max) break;
    }
  }
  const dropped = [...(prior.dropped || []), ...repairDropped];
  if (!added.length) return { ...prior, dropped };
  const sentences = [...base, ...added];
  return {
    date: prior.date || list[0]?.date || berlinToday(),
    kind: 'ai',
    ai: true,
    label: 'KI-Zusammenfassung',
    model: prior.model || AI_MODEL,
    generatedAt: prior.generatedAt || new Date().toISOString(),
    repairedAt: new Date().toISOString(),
    sentences,
    dropped,
    text: sentences.join(' '),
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
      temperature: 0.1,
      max_tokens: 480,
      ...AI_REQUEST_OPTIONS,
    });
    return finalizeDailySummary(extractAiText(result), items);
  } catch (e) {
    console.warn('[brief] Tageszusammenfassung (Workers AI) fehlgeschlagen:', e?.message || e);
    return finalizeDailySummary('', items);
  }
}

function stripBiasPhrases(text) {
  let s = String(text || '');
  const patterns = [
    /\bsehr wichtig\b/gi, /\bleider\b/gi, /\bzum Glück\b/gi, /\bskandalösöb/gi, /\bproblematisch\b/gi,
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

// Politischer Kontext für Abstimmungen und Beschlüsse: parlamentarische,
// gesetzgeberische oder regierungsamtliche Bezüge. "Abstimmung" allein kann
// auch eine Online-Abstimmung, Leserwahl oder einen Ortswettbewerb meinen.
const VOTE_CONTEXT_RE = /\b(?:bundestag|bundesrat|landtag|abgeordnetenhaus|parlament\w*|ausschuss\w*|abgeordnet\w*|fraktion\w*|\w*gesetz(?!geber)\w*|antrag\w*|anträge|beschluss\w*|beschlüsse|vorlage\w*|verordnung\w*|reform\w*|haushalt\w*|etat\w*|(?:bundes|landes)?regierung\w*|kabinett\w*|(?:bundes|landes)?minister\w*|(?:bundes)?kanzler\w*|koalition\w*|opposition\w*|partei\w*|volksabstimmung\w*|referendum\w*|bürgerentscheid\w*|gemeinderat\w*|stadtrat\w*|kreistag\w*|wahlkreis\w*|wahlprogramm\w*|koalitionsvertrag\w*)\b/i;

function hasPoliticalVoteContext(text) {
  return VOTE_CONTEXT_RE.test(String(text || ''));
}

// Tatsächliche Abstimmungs-/Beschlusshandlung, nicht bloß das Nennen des
// Begriffs "Abstimmung" (z. B. Beschreibung einer bestehenden Wahlordnung).
const VOTE_DECISION_RE = /(?<![\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:ß|ss)t|oss(?:en)?|ießen)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\p{L}]*\s+abstimmung|abstimmung\s+(?:über|zum|zur|findet|fand|erfolgt)\b)(?![\p{L}])/iu;

// Nur ausdrückliche Abstimmungs-/Zustimmungssignale rechtfertigen die höchste
// Relevanzstufe vor einem bloßen Beschluss.
const VOTE_STRONG_RE = /(?<![\p{L}])(?:abstimm[\p{L}]*|abgestimmt|namentlich[\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\p{L}]))(?![\p{L}])/iu;

// Gesetzliche Regelung; erkennt auch Komposita wie "Elektromobilitätsgesetz"
// oder "Entwaldungsverordnung", aber nicht "hochgesetzt", "eingesetzten",
// "gesetzlich", "Gesetzgeber" oder "Gesetzgebung".
const LAW_RE = /(?<![\p{L}])(?:gesetz(?!t|lich|geber|gebung)[\p{L}]*|[\p{L}]+gesetz(?:e|es|en)?(?![\p{L}])|[\p{L}]*verordnung[\p{L}]*|verabschied[\p{L}]*(?![\p{L}])(?!\s+(?:sich|ihn|sie|uns|euch|dich|mich)\b))(?![\p{L}])/iu;

// Regierungsbezug nur bei erkennbarer Regierungshandlung im selben Satz, nicht
// bei bloßer Nennung von Regierung/Minister als Objekt der Kritik (z. B.
// Umwelt-Negativpreis, Richterbund-Kritik, Kommentar über US-Außenminister).
const GOVERNMENT_ACTOR_RE = /(?<![\p{L}])(?:(?:bundes|landes)?regierung(?:en)?|bundeskabinett|kabinett(?:e|en)?|(?:bundes|vize)?kanzler(?:in)?|chancellor|[\p{L}]*minister(?!präsident)[\p{L}]*|ministerium[\p{L}]*|staatssekretär(?:in)?[\p{L}]*)(?![\p{L}])/iu;
const GOVERNMENT_ACTION_RE = /(?<![\p{L}])(?:plant|beschließt|beschloss|entscheidet|entschied|will|prüft|setzt|setzte|legt|legte|teilt\s+mit|teilte\s+mit|erklärt|erklärte|fordert|forderte|fördert|förderte|kündigt|kündigte|verhängt|verhängte|beantwortet|antwortet|antwortete|stellt|stellte|startet|startete|initiiert|initiierte|einigt|einigte|verabschiedet|verabschiedete|warnt|warnte|kritisiert|kritisierte|sagt|sagte|bestätigt|bestätigte|dementiert|dementierte|weist|wies|nimmt|nahm|gibt|gab|macht|machte|sieht|sah|empfängt|empfing|berät|beriet|beschäftigt|beschäftigte|äußert|äußerte|bezieht|bezog|hält|hielt|bringt|brachte|übernimmt|übernahm|spricht|sprach|trifft|traf|führt|führte|bezweifelt|bezweifeln|bestreitet|bestreiten|erwägt|erwägen|unterstützt|unterstützte|lehnt|lehnte|genehmigt|genehmigte|untersagt|untersagte|lässt|ließ|sichert|sicherte|finanziert|finanzierte|ermöglicht|ermöglichte|welcome|welcomes|welcomed|announces?|announced|warns?|warned|says?|said|condemns?|condemned|calls?|called|urges?|urged|agrees?|agreed|rejects?|rejected|supports?|supported|opposes?|opposed)(?![\p{L}])/iu;
const GOVERNMENT_STATEMENT_RE = /(?<![\p{L}])(?:statement|erklärung|pressemitteilung|mitteilung)(?![\p{L}])/iu;

const TERMINE_TITLE_RE = /\b(?:termin(?:e|hinweis)?|bildtermine?|medienöffentlicher?\s+termin(?:e)?)\b/i;
const KLEINE_ANFRAGE_RE = /kleine[-\s]?anfrage|\bfragt (?:nach|zu)\b|\banfrage (?:der|zur|von|des|den)\b|\b(?:beantwortet|antwortet|antwortete|antwort)\b[^.!?]{0,80}\banfrage\b/i;
const DEBATTE_TITLE_RE = /(?<![\p{L}])(?:debatte[\p{L}]*|debattier[\p{L}]*|plenum|plenar[\p{L}]*|(?:erste|zweite|dritte)\s+lesung|tagesordnung[\p{L}]*|sitzung[\p{L}]*)(?![\p{L}])/iu;
const DEBATTE_SUMMARY_RE = /(?<![\p{L}])(?:bundestagsdebatte[\p{L}]*|landtagsdebatte[\p{L}]*|plenardebatte[\p{L}]*|plenarsitzung[\p{L}]*|tagesordnung[\p{L}]*|(?:erste|zweite|dritte)\s+lesung|(?:debatte|debatten)\s+(?:im|in\s+der|in\s+dem)\s+(?:bundestag|landtag|parlament)|im\s+(?:bundestag|landtag|parlament)\s+debattiert)(?![\p{L}])/iu;

const VALID_CATEGORIES = new Set(['abstimmung', 'gesetz', 'regierung', 'debatte', 'kleine-anfrage', 'meldung', 'termine']);

// Kategorie wird aus Titel und den ersten beiden Sätzen der Kurzfassung
// bestimmt. Spätere Nebensätze (z. B. Rückblick auf verabschiedete Gesetze in
// einem Interview) sollen die Einordnung nicht dominieren.
function firstSentences(text, count = 2) {
  const s = stripDatePrefix(String(text || '').replace(/\s+/g, ' ').trim());
  if (!s) return '';
  const parts = s.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9"„(])/);
  return parts.slice(0, count).join(' ').trim();
}

function hasGovernmentAction(titleText, lead) {
  const chunks = [
    titleText,
    ...String(lead || '').split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean),
  ];
  for (const chunk of chunks) {
    const actor = chunk.match(GOVERNMENT_ACTOR_RE);
    if (!actor) continue;
    // Handlung muss nach dem Regierungsakteur im selben Satz folgen; so werden
    // Kritik-Objekte ("Kritik an der Bundesregierung") nicht als Regierungshandlung gewertet.
    const rest = chunk.slice(actor.index);
    if (GOVERNMENT_ACTION_RE.test(rest)) return true;
  }
  if (GOVERNMENT_ACTOR_RE.test(titleText) && GOVERNMENT_STATEMENT_RE.test(titleText)) return true;
  return false;
}

function classifyCategoryDetailed(title, description) {
  const titleText = stripDatePrefix(String(title || '')).replace(/\s+/g, ' ').trim();
  const lead = firstSentences(description, 2);
  const t = `${titleText} ${lead}`.toLowerCase();

  // Termine nur anhand des Titels erkennen, nicht wegen beiläufiger Nennung.
  if (TERMINE_TITLE_RE.test(titleText)) return { category: CATEGORY_TERMINE, matched: true };

  // Kleine Anfrage (auch hib-Titel wie "AfD fragt nach ..." und Antworten).
  if (KLEINE_ANFRAGE_RE.test(t)) return { category: 'kleine-anfrage', matched: true };

  // Abstimmung und Beschluss zuerst (vor Gesetz), aber nur bei tatsächlicher
  // Entscheidung und politischem Kontext :  nicht bei Anträgen, Gewinnspielen,
  // Leserwahlen oder Ortswettbewerben. Die Entscheidungssignale werden im
  // Titel erkannt; ein beiläufiger Rückblick im Einleitungssatz (z. B. eine
  // Meldung über die Folgen einer bereits beschlossenen Pflegereform) macht
  // die Meldung nicht zur Abstimmung.
  if (hasPoliticalVoteContext(t) && VOTE_DECISION_RE.test(titleText)) return { category: 'abstimmung', matched: true };

  // Gesetz/Verordnung
  if (LAW_RE.test(t)) return { category: 'gesetz', matched: true };

  // Regierung mit Handlungsbezug
  if (hasGovernmentAction(titleText, lead)) return { category: 'regierung', matched: true };

  // Debatte (inkl. Tagesordnung/Plenarsitzung)
  if (DEBATTE_TITLE_RE.test(titleText) || DEBATTE_SUMMARY_RE.test(lead)) return { category: 'debatte', matched: true };

  return { category: 'meldung', matched: false };
}

// Wirksame Kategorie: aus dem aktuellen Text abgeleitet, damit veraltete
// gespeicherte Kategorien das Ranking nicht verfälschen. Sehr knappe Einträge
// ohne eigenständige Kurzfassung (z. B. manuell/synthetisch angelegte Tests)
// behalten ihre gespeicherte Kategorie, wenn der Text keine Kategorie vorgibt.
// Ausnahme: "gesetz" wird nie aus dem gespeicherten Wert übernommen, sondern
// immer neu klassifiziert, da Gesetzes-Komposita (Elektromobilitätsgesetz etc.)
// präzise erkannt werden müssen.
export function effectiveCategory(entry = {}) {
  const title = String(entry?.title || '');
  const text = entryText(entry);
  const result = classifyCategoryDetailed(title, text);
  if (result.matched) return result.category;
  const stored = String(entry?.category || '');
  const hasOwnSummary = text && normalizeTitle(text) !== normalizeTitle(title);
  if (!hasOwnSummary && VALID_CATEGORIES.has(stored) && stored !== "gesetz") return stored;
  return result.category;
}

// Politische Themenfelder: Gesetz, Regierung, Parlament, Parteien, Wirtschaft,
// Soziales, Sicherheit, EU und internationale Politik.
// Jedes Signal zählt Punkte; ohne klares politisches Signal fällt eine Meldung raus.
const POLITICAL_SIGNALS = [
  { topic: 'parlament', points: 3, re: /\b(bundestag|bundesrat|landtag|parlament|fraktion|ausschuss|kleine anfrage|opposition|fragt nach)/i },
  { topic: 'regierung', points: 3, re: /(bundesregierung|regierung|kabinett|kanzler|minister|staatssekretär)/i },
  { topic: 'gesetz', points: 3, re: LAW_RE },
  { topic: 'gesetz', points: 2, re: /(beschluss|beschlossen|reform|novelle)|verabschiedet(?!\s+(?:sich|ihn|sie|uns|euch|dich|mich))/i },
  { topic: 'gesetz', points: 3, re: /\b(?:abstimmung|abgestimmt)/i, needsVoteContext: true },
  { topic: 'parteien', points: 2, re: /\b(partei|koalition|spd|cdu|csu|afd|linke|fdp|bsw|wahlkampf|parteitag|schwarz-rot)/i },
  { topic: 'parteien', points: 2, re: /\bGrüne[n]?\b/ },
  { topic: 'wirtschaft', points: 2, re: /\b(wirtschaft|konjunktur|inflation|haushalt|steuer|zoll|arbeitsmarkt|unternehmen|industrie|gewerkschaft|tarif|preise|energiepolitik)/i },
  { topic: 'soziales', points: 2, re: /\b(rente|pflege|gesundheit|kranken|krankschreibung|kassenärzt|grippe|corona|infektion|rki\b|robert koch|bürgergeld|sozial|bildung|schule|miete|mieter|mietpreis|wohnung|wohnungen|wohnungsmarkt|wohnungsnot|wohnraum|wohnen|wohngeld|wohnkosten|armut)/i },
  { topic: 'sicherheit', points: 2, re: /\b(sicherheit|bundeswehr|verteidigung|krieg|angriff|raketen|einschläge|terror|spionage|kriminalität|justiz|gericht|verfassungsschutz|asyl|abschieb|migration|grenz|fahndung)/i },
  // "Polizei" allein (z. B. lokale Polizeimeldung/Verkehrsschilder-Streich)
  // ist noch kein Politiksignal; es zählt nur mit weiterem Politikbezug.
  { topic: 'sicherheit', points: 2, re: /\bpolizei\w*\b/i, needsOtherPolitical: true },
  { topic: 'eu', points: 2, re: /\b(eu\b|europäische union|europäisches parlament|europäische kommission|kommission|brüssel|europäer|nato)/i },
  { topic: 'international', points: 2, re: /\b(usa|trump|russland|ukraine|israel|iran|china|serbien|türkei|syrien|außenpolitik|diplomatie|vereinte nationen|uno|kongress)/i },
];

// Themen ohne klaren Politikbezug: Kultur, Sport, Lifestyle, Buntes, Jubiläen.
const NON_POLITICAL_SIGNALS = [
  { topic: 'kultur', points: 4, re: /\b(film|kino|western|italowestern|schauspieler|regisseur|musik|album|konzert|festival|theater|museum|kunst|literatur|roman|serie|podcast|comedy|satire|promi)/i },
  { topic: 'sport', points: 4, re: /\b(sport|fußball|bundesliga|olympia|olympisch|tennis|handball|basketball|formel 1|dfb)/i },
  { topic: 'lifestyle', points: 3, re: /\b(haarschnitt|friseur|barber\b|mode(?!ll|rn|r[aeiou])|beauty|kosmetik|rezept(?:e|en)?\b|küche|restaurant|reise(?!warn)|tourismus|wellness|horoskop|\w*wetter\b|advent|weihnacht|geschenk|roboterhund|hund(?!ert)|katze)/i },
  { topic: 'service', points: 3, re: /\b(tipps?|ratgeber|service|verbrauchertipps?)\b/i },
  { topic: 'buntes', points: 3, re: /\b(jubiläum|jahrestag|geburtstag|jährig|jahre alt|gestorben|verstorben|lotterie|el gordo|kurios\w*)/i },
  { topic: 'medien', points: 2, re: /\b(tagesschau24|fernsehprogramm|programmhinweis|marktbericht|dax|börse|aktie)/i },
  { topic: 'ziviles engagement', points: 2, re: /\b(spende|spenden|hilfsorganisation|ehrenamt|guten zweck|bedürftige)/i },
  { topic: 'tourismus', points: 4, re: /\b(tauchort|tauchsee|tauchgebiet|tauchschule|tauchurlaub|tauchen|taucher|schnorcheln|strand|strände|wanderweg|wanderung|ausflugsziel|ausflugsziele|freizeitpark|sehenswürdigkeit|sehenswürdigkeiten)\b/i },
  { topic: 'wettbewerb', points: 4, re: /\b(wettbewerb|wettkampf)\b(?=[^.]*\b(?:schönst\w*|besten?|preis|titel|auszeichnung|sieger|gewinner|teilnehmer|nominiert|abstimmung|stimmen)\b)|\b(leserwahl|publikumspreis|publikumswahl|online-?abstimmung|schönst(?:e|er|es|en)|beliebtest(?:e|er|es|en)|preisverleihung)\b/i },
];

// Programmhinweise und Sendungsseiten (z. B. "Politbarometer vom …") sind
// keine Nachrichtenmeldungen und werden unabhängig vom Thema aussortiert.
const PROGRAM_LISTING_PATTERNS = [
  /^heute journal\b.*\bvom\b/i,
  /^politbarometer\b.*\bvom\b/i,
  /^berlin direkt\b.*\bvom\b/i,
  /^was nun,\s*herr\b/i,
  /^toll!\s+satirischer\s+jahresrückblick\b/i,
  /^mdr aktuell live\s*:/i,
  /^ndr info\s+\d{1,2}[:.]\d{2}\b/i,
  /^tagesschau24\b/i,
];

export function isProgramListingTitle(title) {
  const t = String(title || '').trim();
  return PROGRAM_LISTING_PATTERNS.some((re) => re.test(t));
}

// Prüft, ob eine Meldung klaren Politikbezug hat. Kultur, Sport, Lifestyle,
// Buntes und Jubiläen werden von politischen Themen überstimmt.
export function politicalRelevance(title, description = '') {
  const text = `${title || ''} ${description || ''}`;
  const topics = new Set();
  let political = 0;
  let nonPolitical = 0;
  const weakSignals = [];
  for (const signal of POLITICAL_SIGNALS) {
    if (!signal.re.test(text)) continue;
    if (signal.needsVoteContext && !hasPoliticalVoteContext(text)) continue;
    if (signal.needsOtherPolitical) { weakSignals.push(signal); continue; }
    political += signal.points;
    topics.add(signal.topic);
  }
  // Schwache Signale wie "Polizei" zählen nur, wenn bereits ein anderes
  // politisches Thema getroffen wurde.
  if (political >= 2) {
    for (const signal of weakSignals) {
      political += signal.points;
      topics.add(signal.topic);
    }
  }
  for (const signal of NON_POLITICAL_SIGNALS) {
    if (!signal.re.test(text)) continue;
    nonPolitical += signal.points;
    topics.add(signal.topic);
  }
  const programListing = isProgramListingTitle(title);
  if (programListing) {
    nonPolitical += 10;
    topics.add('medien');
  }
  return {
    relevant: !programListing && political >= 2 && political > nonPolitical,
    political,
    nonPolitical,
    topics: [...topics],
  };
}

// Roh-Meldung: nur die institutionellen Feeds (Bundestag, Regierung, Bundesrat)
// sind per Definition politisch; Medien- und Statistikfeeds müssen den Filter bestehen.
export function isPoliticalItem(item = {}, feed = {}) {
  if (POLITICAL_INSTITUTIONS.includes(String(feed.institution || '').toLowerCase())) return true;
  return politicalRelevance(item.title, item.description || '').relevant;
}

function entryText(entry = {}) {
  return entry?.summary || entry?.what || entry?.description || '';
}

// Fertiger Brief-Eintrag: gleiche Prüfung, Quelle über die Tags erkennbar.
export function isPoliticalEntry(entry = {}) {
  if (isBrokenBriefTitle(entry?.title, entry)) return false;
  const tags = (entry.tags || []).map((t) => String(t).toLowerCase());
  if (tags.includes('bundestag') || tags.includes('bundesregierung') || tags.includes('bundesrat')) return true;
  return politicalRelevance(entry?.title, entryText(entry)).relevant;
}

// Klar unpolitische Themen (z. B. Wettbewerbe, Leserwahlen, Tourismus) mit
// erkennbarem Nicht-Politik-Signal. Sie werden aus Auswahl und Top-Listen
// ferngehalten, auch wenn sie aus älteren Daten noch eine politische Kategorie tragen.
export function isClearlyNonPoliticalEntry(entry = {}) {
  const relevance = politicalRelevance(entry?.title, entryText(entry));
  if (relevance.relevant) return false;
  if (relevance.nonPolitical > 0) return true;
  // Meldungen aus nicht-institutionellen Quellen ohne jedes Politiksignal
  // (z. B. lokale Polizei-/Verkehrsmeldung) sind ebenfalls unpolitisch.
  const tags = (entry.tags || []).map((t) => String(t).toLowerCase());
  if (!tags.length) return false;
  if (tags.some((t) => POLITICAL_INSTITUTIONS.includes(t))) return false;
  return true;
}

// Termine, Sitzungs- und Verfahrenshinweise: nur am Titel erkennen, damit
// inhaltliche Interviews/Meldungen mit beiläufigen Datums- oder Terminworten
// nicht ausgeschlossen werden.
const APPOINTMENT_TITLE_PATTERNS = [
  /\b(?:am|vom|für den)\s+(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/i,
  /\b\w*sitzung(?:en)?\b/i,
  /\banhörung(?:en)?\b/i,
  /\btagesordnung(?:en)?\b/i,
  /\bsitzungswoche\b/i,
  /\btermin(?:e|en|hinweis)?\b/i,
  /\bbildtermine?\b/i,
];

const ROUTINE_TITLE_PATTERNS = [
  /medienöffentliche? termine?/i,
  /bildtermine?/i,
  /terminhinweis/i,
  /presstermin/i,
  /öffentliche anhörung/i,
  /sitzungswoche/i,
  /tagesordnungen?/i,
  /ergänzungsmitteilung/i,
  /akkreditierungsstelle/i,
  /marktbericht/i,
  /\bdax\b/i,
  /börsenbericht/i,
  /lotterie/i,
  /el gordo/i,
  /wetter(bericht|vorhersage)?/i,
  /unwetterwarnung/i,
  /tagesschau24/i,
  /fernsehprogramm/i,
  /programmhinweis/i,
];

export function isAppointmentEntry(entry = {}) {
  if ((entry.category || '') === 'termine') return true;
  const title = stripDatePrefix(entry.title);
  return APPOINTMENT_TITLE_PATTERNS.some((re) => re.test(title));
}

export function isRoutineEntry(entry = {}) {
  if (isAppointmentEntry(entry)) return true;
  const title = stripDatePrefix(entry.title);
  return ROUTINE_TITLE_PATTERNS.some((re) => re.test(title));
}

// Zentraler Auswahlfilter für Top-Listen, Tagesauswahl und Briefinhalt.
export function isSelectableEntry(entry = {}) {
  if (!entry || !String(entry.title || '').trim()) return false;
  if (isBrokenBriefTitle(entry.title, entry)) return false;
  if (isRoutineEntry(entry)) return false;
  // Liveblogs/Ticker mischen Themen und werden nicht als eigene Meldungen in
  // Brief oder Tageszusammenfassung übernommen.
  if (isLiveblogEntry(entry)) return false;
  return !isClearlyNonPoliticalEntry(entry);
}

// Wie viele Menschen betreffen die Themen? Breite Politikfelder zählen mehr
// als Einzelfälle, Kleine Anfragen bleiben bewusst niedrig.
const IMPACT_SIGNALS = [
  { points: 12, re: /\b(gesetz(?:entwurf)?|verordnung|reform|beschluss|beschlossen|abstimmung|verabschiedet)\b/i },
  { points: 10, re: /\b(bundestag|bundesrat|bundesregierung|regierung|kabinett|kanzler(?:in)?|minister(?:in)?|ministerium)\b/i },
  { points: 8, re: /\b(rente|pflege|gesundheit|kranken(?:kasse|versicherung)?|steuer|haushalt|miete|wohn(?:ung|en|immobilien)?|energie|bildung|schule|arbeitsmarkt|sozial|asyl|migration|verteidigung|bundeswehr|inflation|preise|zoll)\b/i },
  { points: 8, re: /\b(krieg|angriff|raketen|terror|katastrophe|krise|notstand)\b/i },
  { points: 6, re: /\b(eu|europa|nato|vereinte nationen|international)\b/i },
  { points: 5, re: /\b(partei|koalition|opposition|fraktion|wahl)\b/i },
  { points: 5, re: /\b(urteil|gericht|verfassungsgericht)\b/i },
];
const BROAD_SCOPE = /\b(millionen?|milliarden?|bundesweit|deutschlandweit|flächendeckend|alle (?:bürger|verbraucher|rentner|patienten|schüler|mieter|familien|unternehmen|beschäftigten))\b/i;

export function impactScore(entry = {}) {
  const text = `${entry.title || ''} ${entryText(entry)}`;
  const category = effectiveCategory(entry);
  let score = 0;
  for (const signal of IMPACT_SIGNALS) if (signal.re.test(text)) score += signal.points;
  if (BROAD_SCOPE.test(text)) score += 8;
  if (/\b\d{1,3}(?:\.\d{3})+(?:,\d+)?\b/.test(text)) score += 4; // große Zahlen wie 800.000
  if (category === 'kleine-anfrage') score = Math.min(score, 10);
  if (category === 'termine') score = 0;
  if (isClearlyNonPoliticalEntry(entry)) score = Math.min(score, 10);
  return Math.min(score, 40);
}

// Relevanz: Kategorie-Basis + Reichweite + politische Tragweite. Entscheidungen
// stehen damit vor Kleinen Anfragen, breite Themen vor Einzelfällen, und
// Krieg, Frieden und Außenpolitik stehen an der Spitze.
const CATEGORY_BASE = { abstimmung: 100, gesetz: 90, regierung: 80, debatte: 60, meldung: 40, 'kleine-anfrage': 10, termine: 5 };

// Politische Tragweite: Kriege, bewaffnete Konflikte und Außenpolitik betreffen
// das Land insgesamt und stehen deshalb über Routine-Meldungen aus dem
// Regierungsbetrieb. Die Muster sind eng gefasst, damit nicht jede beiläufige
// Erwähnung von "Angriff" oder einem Land den Rang verändert.
const HARD_CONFLICT_RE = /\b(?:krieg(?:s|e|en)?|militärschl[aä]g\w*|militäreinsatz|militärintervention|luftschlag|luftangriff|raketenangriff|bodenoffensive|invasion|besatzung|gefecht(?:e)?|kriegshandlung(?:en)?|waffenstillstand|friedensverhandlung(?:en)?|friedensgespräch(?:e)?|bündnisfall|verteidigungsfall|truppen|soldaten)\b/i;
const ARMED_ATTACK_RE = /\b(?:angriff|angriffe|angriffen|angegriffen|rakete(?:n)?|bombe(?:n)?|beschuss|beschossen)\b/i;
const FOREIGN_POLICY_RE = /\b(?:außenpolitik|außenminister(?:in)?|auswärtige[rs]?\s+(?:politik|amt|minister(?:in)?)|völkerrecht(?:lich)?|diplomatie|diplomatisch\w*|botschafter(?:in)?|sanktion(?:en)?|nato|vereinte[n]?\s+nationen|sicherheitsrat|uno|eu-gipfel|gipfeltreffen|staatsbesuch)\b/i;
const FOREIGN_ACTOR_RE = /\b(?:usa|us|vereinigte[n]?\s+staaten|russland|ukraine|kuba|israel|iran|china|taiwan|nordkorea|südkorea|syrien|irak|afghanistan|pakistan|serbien|kosovo|bosnien|kroatien|belarus|moldau|georgien|armenien|aserbaidschan|türkei|ägypten|saudi-arabien|jemen|libyen|sudan|somalia|kongo|polen|frankreich|grossbritannien|großbritannien|italien|spanien|niederlande|belgien|ungarn|slowakei|tschechien|österreich|schweiz|schweden|norwegen|finnland|dänemark|griechenland|portugal|brasilien|argentinien|venezuela|kolumbien|mexiko|kanada|indien|japan|australien)\b/i;
// Sicherheits- und Krisenkontext für Außenpolitik-Meldungen, die keine
// ausdrückliche Angriffsformulierung im kurzen Text tragen.
const FOREIGN_SECURITY_RE = /\b(?:militär|krieg|angriff|schlag|rakete|bombe|truppen|soldaten|sicherheitsberater|verteidigung|nuklear|atomwaffen|sanktion|diplomatie|außenpolitik|völkerrecht|konflikt|krise|einsatz|frieden|gipfel)\b/i;
// Breite Wirkung von Gesetzen: große Vorhaben mit Millionen-, Flächen- oder
// Alle-Bürger-Bezug. Fachbegriffe wie "Rente" zählen bereits über impactScore.
const BROAD_LEGAL_IMPACT_RE = /\b(?:million(?:en)?|milliarde(?:n)?|bundesweit|deutschlandweit|flächendeckend|landesweit|hunderttausende?|millionenfach|alle\s+(?:bürger|verbraucher|rentner|patienten|familien|unternehmen|beschäftigten|mieter|autofahrer|steuerzahler))\b/i;

// Zusatzpunkte für politische Tragweite. Wird in relevanceScore und damit in
// allen Ranglisten (Startseite, Brief, Archiv) verwendet.
export function politicalWeight(entry = {}, textArg = '', categoryArg = '') {
  const text = textArg || `${entry.title || ''} ${entryText(entry)}`;
  const category = categoryArg || effectiveCategory(entry);
  let weight = 0;
  // Höchste Stufe: direkte Kriegshandlung oder militärische Intervention.
  if (HARD_CONFLICT_RE.test(text)) weight += 34;
  // Bewaffneter Angriff im außen- oder sicherheitspolitischen Kontext.
  if (ARMED_ATTACK_RE.test(text) && (FOREIGN_POLICY_RE.test(text) || FOREIGN_ACTOR_RE.test(text))) weight += 28;
  // Außenpolitische oder völkerrechtliche Einordnung ohne aktiven Angriff.
  else if (FOREIGN_POLICY_RE.test(text)) weight += 8;
  // Ausländischer Akteur im Sicherheits- oder Krisenkontext.
  else if (FOREIGN_ACTOR_RE.test(text) && FOREIGN_SECURITY_RE.test(text)) weight += 16;
  // Gesetze und Beschlüsse mit nachweislich breiter Wirkung.
  if ((category === 'gesetz' || category === 'abstimmung') && BROAD_LEGAL_IMPACT_RE.test(text)) weight += 6;
  return weight;
}

export function relevanceScore(entry = {}) {
  const text = `${entry.title || ''} ${entryText(entry)}`;
  const category = effectiveCategory(entry);
  const nonPolitical = isClearlyNonPoliticalEntry(entry);
  let score = (CATEGORY_BASE[category] ?? 40) + impactScore(entry) + politicalWeight(entry, text, category);
  // Ausdrückliche Signale für Entscheidungen vor bloßen Meldungen. "Abstimmung"
  // zählt nur bei tatsächlicher Entscheidung mit politischem Kontext, nicht in
  // Anträgen, Wettbewerben oder Leserwahlen. Kleine Anfragen bleiben bewusst
  // niedrig, auch wenn in ihrer Antwort ein Gesetz genannt wird.
  if (!nonPolitical) {
    if (category === 'abstimmung') {
      if (hasPoliticalVoteContext(text) && VOTE_STRONG_RE.test(text)) score = Math.max(score, 120);
      else score = Math.max(score, 110);
    } else if (category === 'gesetz') {
      score = Math.max(score, 100);
    }
  }
  if (category === 'kleine-anfrage') score = Math.min(score, 20);
  if (category === 'termine') score = Math.min(score, 5);
  // Klar unpolitische Themen dürfen trotz gespeicherter Kategorie nicht wie
  // politische Entscheidungen ranken.
  if (nonPolitical) return Math.min(score, 10);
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
      const category = classifyCategoryDetailed(item.title || '', item.description || '').category;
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
  const bundledTermine = bundleTermineItems(termineItems);
  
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
    const date = item.date || berlinToday();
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
  classifyCategoryDetailed,
  filterAndCategorizeItems,
  bundleTermineItems,
  generateTermineSummary,
  extractiveFallbackSummary,
  CATEGORY_TERMINE,
  VALID_CATEGORIES,
  POLITICAL_INSTITUTIONS,
  hasCopiedSpan,
  hasExcessiveCopiedSpan,
  isLiveblogEntry,
  isValidBriefSummary,
};



// Erkennt Liveblog/Ticker-Einträge anhand von Titel und Beschreibung
function isLiveblogEntry(entry = {}) {
  const t = String(entry.title || '').toLowerCase();
  const d = String(entry.description || '').toLowerCase();
  if (/liveblog|liveticker|im liveblog|im ticker/.test(t)) return true;
  if (/minute für minute|laufender bericht/.test(d)) return true;
  return false;
}
// Eigene Kurzfassung via Workers AI binding (env.AI). Ohne KI wird nur der Titel übernommen.
export async function summarizeWithWorkersAi(aiBinding, sourceText, title, { messages = null } = {}) {
  const input = `Titel: ${title}\nQuelltext: ${sourceText}`;
  const result = await aiBinding.run(AI_MODEL, {
    messages: messages || [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input }
    ],
    temperature: 0.1,
    max_tokens: BRIEF_SUMMARY_MAX_TOKENS,
    ...AI_REQUEST_OPTIONS,
  });
  return clampToSentences(stripBiasPhrases(extractAiText(result)), BRIEF_SUMMARY_MAX_SENTENCES, BRIEF_SUMMARY_MAX_CHARS);
}

// Nacharbeit für eine einzelne Meldung, wenn die erste KI-Fassung an der
// Quellbindung oder am Kopier-Schutz gescheitert ist.
function buildSummaryRepairPrompt({ title = '', sourceText = '', rejectedText = '', reason = '' } = {}) {
  const hint = String(reason || '').trim();
  return {
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Titel: ${title}\nQuelltext: ${sourceText}\n\nDer vorherige Entwurf wurde verworfen${hint ? ` (Grund: ${hint})` : ''}:\n${rejectedText}\n\nFormuliere die Kurzfassung neu in eigenen Worten. Verwende nur Namen, Begriffe und Zahlen, die im Quelltext stehen; übernimm keine langen Passagen wörtlich. Gib nur die Sätze aus.`,
      },
    ],
  };
}

export async function summarizeItem(item, feed, env = {}) {
  // Datumspräfixe wie "18.12.2026 | " gehören nicht in den Anzeigetitel; das
  // Datum steht separat am Eintrag. Für die Quellbindung bleibt der übrige
  // Titel zusammen mit der Quellenbeschreibung maßgeblich.
  const title = normalizeForMatch(cleanEntryTitle(item.title || ''));
  const sourceText = normalizeForMatch(`${title}. ${item.description || ''}`);
  if (!title) return { ok: false, reason: 'Titel fehlt' };

  // Liveblogs und Ticker werden nicht zusammengefasst (mischen Themen).
  if (isLiveblogEntry(item)) {
    return {
      ok: true,
      entry: {
        id: `auto-${slug(item.link || item.title || '').slice(0, 60)}`,
        date: item.date || berlinToday(),
        title: normalizeForMatch(cleanEntryTitle(item.title || '')),
        summary: normalizeForMatch(cleanEntryTitle(item.title || '')),
        status: 'Liveblog/Ticker (nur Titel)',
        lastChecked: item.date || berlinToday(),
        sources: [{ label: feed.sourceLabel, url: item.link, date: item.date || berlinToday() }],
        tags: [feed.tag, 'Automatisch', 'Liveblog'],
        auto: true,
        aiDraft: false,
        aiMode: 'liveblog-title-only',
        category: effectiveCategory({ title: item.title || '', description: item.description || '' }),
      },
    };
  }

  let summary = '';
  let mode = 'title-only';
  let aiDraft = false;
  let aiRejectReason = '';

  if (env?.AI && typeof env.AI.run === 'function') {
    let rejectedText = '';
    let lastReason = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const repair = attempt > 0
          ? buildSummaryRepairPrompt({ title, sourceText, rejectedText, reason: lastReason })
          : null;
        const rawAiText = await summarizeWithWorkersAi(env.AI, sourceText, title, repair ? { messages: repair.messages } : {});
        const aiText = clampToSentences(
          stripBiasPhrases(rawAiText),
          BRIEF_SUMMARY_MAX_SENTENCES,
          BRIEF_SUMMARY_MAX_CHARS
        );
        const grounded = summaryIsGrounded(aiText, sourceText);
        let reason = '';
        if (!aiText) reason = 'Leere KI-Zusammenfassung';
        else if (!grounded.ok) reason = grounded.reason;
        else if (hasExcessiveCopiedSpan(aiText, sourceText)) reason = 'KI-Zusammenfassung übernimmt Quelltext wörtlich';
        else {
          const valid = isValidBriefSummary(aiText);
          if (!valid.ok) {
            reason = valid.reason;
            console.warn(`[brief] KI-Kurzfassung verworfen (${title}): ${valid.reason}`);
          }
        }
        if (!reason) {
          summary = aiText;
          mode = env.AI_MODE || 'workers-ai-binding';
          aiDraft = true;
          aiRejectReason = '';
          break;
        }
        lastReason = reason;
        rejectedText = aiText;
        aiRejectReason = reason;
      } catch (e) {
        aiRejectReason = `Workers AI fehlgeschlagen: ${e?.message || e}`;
        console.warn('[brief] Workers AI fehlgeschlagen:', e?.message || e);
        break;
      }
    }
  }

  if (!summary) {
    // Ohne (gültige) KI: kurzen Auszug aus der Quellenbeschreibung übernehmen,
    // sofern einer vorliegt; sonst bleibt nur der Titel.
    const excerpt = clampToSentences(extractiveFallbackSummary(item.description || '', 2), 2, 420);
    if (excerpt && excerpt.length >= 20 && normalizeTitle(excerpt) !== normalizeTitle(title)) {
      const valid = isValidBriefSummary(excerpt);
      if (valid.ok) {
        summary = excerpt;
        mode = 'excerpt';
        aiDraft = false;
      } else {
        console.warn(`[brief] Auszug verworfen (${title}): ${valid.reason}`);
        summary = title;
        mode = 'title-only';
        aiDraft = false;
      }
    } else {
      summary = title;
      mode = 'title-only';
      aiDraft = false;
    }
  }

  const date = item.date || berlinToday();
  const entry = {
    id: `auto-${slug(item.link || title).slice(0, 60)}`,
    date,
    title,
    summary,
    status: aiDraft ? 'KI-Entwurf (quellenbasiert)' : (mode === 'excerpt' ? 'Quellenbasiert (Auszug)' : 'Ohne KI (nur Titel)'),
    lastChecked: date,
    sources: [{ label: feed.sourceLabel, url: item.link, date }],
    tags: [feed.tag, 'Automatisch', ...(aiDraft ? ['KI-Entwurf'] : [])],
    auto: true,
    aiDraft,
    aiMode: mode,
    category: effectiveCategory({ title, description: item.description || '' }),
  };
  return {
    ok: true,
    aiRejectReason: aiRejectReason || undefined,
    entry,
  };
}

const FEED_TIMEOUT_MS = 15000;
const FEED_RETRIES = 2;

export async function fetchFeed(feed, { today = berlinToday() } = {}) {
  let lastError = null;
  for (let attempt = 0; attempt <= FEED_RETRIES; attempt++) {
    try {
      const res = await fetch(feed.url, {
        headers: {
          'accept': 'application/rss+xml, application/xml, text/xml, */*',
          'user-agent': 'abwaegen-brief/1.0 (+https://abwaegen.syphon161.workers.dev)',
        },
        signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
      });
      if (!res.ok) {
        const err = new Error(`Feed ${feed.url} failed: HTTP ${res.status}`);
        err.retryable = res.status === 408 || res.status === 429 || res.status >= 500;
        throw err;
      }
      const xml = await res.text();
      const parsed = parseRss(xml);
      if (!parsed.length) throw new Error(`Feed ${feed.url} enthält keine RSS-Einträge`);
      // Nur Meldungen mit klarem Politikbezug weiterreichen (Kultur, Sport,
      // Lifestyle, Buntes und Jubiläen fallen bei tagesschau heraus).
      const political = parsed.filter((item) => isPoliticalItem(item, feed));
      // Meldungen, die erst in der Zukunft (deutsche Ortszeit) datiert sind,
      // sind Vorschau-/Fehlzeiten-Einträge der Quellen und noch nicht Teil des Briefs.
      const items = filterFutureItems(political, today);
      if (items.length !== political.length) {
        console.warn(`[brief] Feed ${feed.url}: ${political.length - items.length} Meldung(en) mit Datum nach ${today} übersprungen`);
      }
      return { feed, items };
    } catch (err) {
      lastError = err;
      // Netzwerkfehler, Timeouts und 5xx/429 sind vorübergehend und werden
      // erneut versucht; endgültige 4xx (z. B. umgezogene Feed-URL) nicht.
      const retryable = err?.retryable !== false;
      if (attempt >= FEED_RETRIES || !retryable) break;
      if (attempt === 0) console.warn(`[brief] Feed ${feed.url}: ${err?.message || err} :  neuer Versuch`);
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

// Prüft, ob eine vorherige KI-Zusammenfassung noch gültig ist (keine erfundenen Zahlen/Namen).
export function previousSummaryStillValid(item, prevSummary) {
  if (!item || !prevSummary || !prevSummary.summary) return false;
  const grounded = summaryIsGrounded(prevSummary.summary, `${item.title || ''} ${item.description || ''}`).ok;
  if (grounded) return true;
  const s = String(prevSummary.summary || '').trim();
  const metaOnly = /^(es wird (berichtet|gemeldet)|der sprecher teilte mit|nach Angaben)/i.test(s);
  const hasFact = /\b\d[\d.,%]*\b|(beschlossen|zugestimmt|abgestimmt|verabschiedet|reformiert|erhöht|gesenkt)/i.test(s);
  if (metaOnly && !hasFact) return false;
  return grounded;
}

// Nutzt eine zuvor erzeugte KI-Zusammenfassung wieder, wenn sie noch gültig ist.
export function reusePreviousSummary(baseReuseEntry, prevMap, { requireAi = false, item: ctxItem = baseReuseEntry } = {}) {
  if (!ctxItem || !ctxItem.id) return null;
  const prev = prevMap && prevMap.get(ctxItem.id);
  if (!prev || !prev.summary) return null;
  if (requireAi && !prev.aiDraft) return null;
  if (!previousSummaryStillValid(ctxItem, prev)) return null;
  return {
    id: ctxItem.id,
    title: ctxItem.title || '',
    summary: prev.summary,
    aiDraft: prev.aiDraft === true,
    aiMode: prev.aiMode || 'excerpt',
    sources: prev.sources || [],
    lastChecked: ctxItem.date || berlinToday(),
    tags: ['Automatisch', prev.aiDraft ? 'KI-Entwurf' : 'Quellenbasiert (Auszug)'],
    auto: true,
    category: effectiveCategory({ title: ctxItem.title || '', description: ctxItem.description || '' }),
  };
}
