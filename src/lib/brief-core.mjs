// RSS-/Atom-Quellen des Daily Brief. URLs am 2026-12-29 abgerufen und auf g++ltige Feeds gepr++ft.
// Institutionelle Feeds (Bundestag, Bundesregierung, Bundesrat) sind per Definition politisch;
// alle ++brigen Quellen (Medien, Statistik) m++ssen den Politikfilter bestehen.
// Es werden nur Titel, Link und eine eigene Kurzfassung ++bernommen. Es wurden keine Quelltexte verwendet.
export const POLITICAL_INSTITUTIONS = ['bundestag', 'bundesregierung', 'bundesrat'];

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
  // +�ffentlich-rechtliche Medien: nur Politik- bzw. Nachrichtenfeeds ohne Boulevard/Paywall,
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
  // Deutsche Welle: allgemeiner Feed :  Lifestyle-/Hobbyeintr+�ge m++ssen ++ber
  // politischeRelevance herausfallen.
  { url: 'https://rss.dw.com/rdf/rss-de-all', tag: 'dw', institution: 'medien', sourceLabel: 'Deutsche Welle: Nachrichten' },
  // Amtliche Statistik: durchl+�uft den Politikfilter.
  { url: 'https://www.destatis.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/Aktuell.xml', tag: 'destatis', institution: 'destatis', sourceLabel: 'Destatis: Aktuell' },
];

// EU-Kommission-Presscorner bewusst nicht in FEEDS: der Feed tr+�gt ++berwiegend
// englische Titel und "Factsheet"-Eintr+�ge ohne klaren Politikbezug.

// Aktives Workers-AI-Modell (Katalog: https://developers.cloudflare.com/workers-ai/models/).
// Das fr++here @cf/meta/llama-3.1-8b-instruct wurde am 2026-05-30 abgeschaltet.
export const AI_MODEL = '@cf/zai-org/glm-4.7-flash';
// GLM-4.7-Flash aktiviert Reasoning standardm+�+�ig; f++r kurze, quellgebundene
// Zusammenfassungen soll das Token-Budget nicht f++r Denk-Tokens draufgehen.
export const AI_REQUEST_OPTIONS = { chat_template_kwargs: { enable_thinking: false } };
// L+�ngenrahmen f++r KI-Kurzfassungen einzelner Meldungen. Die Tageszusammenfassung
// hat eigene Regeln (DAILY_SUMMARY_PROMPT) und bleibt unver+�ndert.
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
  '- In eigenen Worten formulieren; keine vollst+�ndigen S+�tze w+�rtlich aus dem Quelltext ++bernehmen.',
  `- Schreibe ${BRIEF_SUMMARY_MAX_SENTENCES} vollst+�ndige S+�tze mit insgesamt etwa 350 bis ${BRIEF_SUMMARY_MAX_CHARS} Zeichen; nur wenn der Quelltext deutlich weniger hergibt, gen++gen weniger S+�tze. Gib nur die S+�tze aus (keine +�berschrift, keine Aufz+�hlung, keine Einleitung).`,
  '- Gib alle wichtigen Informationen aus dem Quelltext wieder: wer, was, wo und wann (soweit genannt), zentrale Zahlen sowie Ziel, Hintergrund, Folgen oder Reaktionen, sofern sie im Quelltext stehen.',
  '- Jeder Satz nennt einen neuen, wichtigen Punkt; keine Wiederholungen, keine F++lls+�tze und keine Nebens+�chlichkeiten.',
  '- Deutsch.',
  '- Wenn der Quelltext zu wenig enth+�lt: gib nur die sicher belegten Fakten aus dem Quelltext wieder und f++lle nicht auf.',
].join('\n');

export const DAILY_SUMMARY_SENTENCES = 5;
export const DAILY_SUMMARY_PROMPT = [
  'Du fasst die politischen Meldungen eines Tages neutral zu einer Tageszusammenfassung zusammen.',
  'Strenge Regeln:',
  `- Genau ${DAILY_SUMMARY_SENTENCES} kurze, vollst+�ndige S+�tze auf Deutsch; gib nur diese S+�tze aus (keine +�berschrift, keine Aufz+�hlung, keine Einleitung).`,
  '- Die Meldungen sind nach Wichtigkeit sortiert (1 = wichtigste). Beginne mit Meldung 1 und behandle die wichtigsten Meldungen zuerst; jede Meldung h+�chstens einmal.',
  '- Jeder Satz nennt konkrete, in der Meldung belegte Fakten (wer, was, wo, ggf. Zahl). Keine blo+�en +�berschriften, Allgemeinpl+�tze oder F++lls+�tze.',
  '- Nur Fakten aus den ++bergebenen Meldungen. Keine Namen, Orte, Organisationen, Zahlen, Ursachen, Motive oder Zusammenh+�nge erg+�nzen, die nicht ausdr++cklich in der Meldung stehen.',
  '- Einschr+�nkungen der Quelle beibehalten (z. B. "plant", "soll", "offenbar"); Spekulationen nicht als Tatsache formulieren.',
  '- Keine Wertung, keine Adjektive mit Bias, keine Fragen und keine Aufforderungen.',
  '- Zahlen nur nennen, wenn sie so in den Meldungen stehen; nicht runden oder umrechnen.',
  '- In eigenen Worten, pr+�zise und grammatisch sauber formulieren; keine langen Passagen w+�rtlich abschreiben, keine verschachtelten Aufz+�hlungen.',
  '- Keine S+�tze, die nur allgemein sagen, dass etwas geplant, umstritten oder wichtig ist, ohne die konkrete Ma+�nahme zu nennen.',
].join('\n');

// Text aus einer Workers-AI-Antwort ziehen. Je nach Modell kommt entweder
// { response: "..." } (+�ltere Text-Generation-Modelle) oder ein OpenAI-kompatibles
// { choices: [{ message: { content: "..." } }] } zur++ck (z. B. GLM-4.7-Flash).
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
    .replace(/&auml;/g, '+�').replace(/&ouml;/g, '+�').replace(/&uuml;/g, '++').replace(/&Auml;/g, '+�').replace(/&Ouml;/g, '+�').replace(/&Uuml;/g, '+�').replace(/&szlig;/g, '+�')
    .replace(/&euro;/g, '��').replace(/&ndash;/g, ': ').replace(/&mdash;/g, ': ').replace(/&hellip;/g, '...')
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
// RSS-Kategorien und geh+�rt nicht in den Meldungstext.
const HIB_DOCUMENT_TYPES = [
  'KleineAnfrage', 'Antwort', 'Gesetzentwurf', 'Beschlussempfehlung', 'Unterrichtung',
  'Bericht', 'Antrag', 'Vorlage', 'Mitteilung', 'Entschlie+�ungsantrag',
  '+�nderungsantrag', 'Empfehlung', 'Stellungnahme', 'Verordnung', 'Anh+�rung',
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

// Vorschau-Eintr+�ge mit Datum nach dem heutigen Tag (deutsche Ortszeit) d++rfen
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
      // Manche Feeds (z. B. Bundesrat) tragen das Datum nur im Titel: "18.12.2026 | ...".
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

// Vergleichbare URL: ohne Fragment, Tracking-Parameter und abschlie+�enden Slash.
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

// Anzeigetitel ohne redundantes Datumspr+�fix (z. B. "18.12.2026 | "). Das
// Datum wird im Brief separat gef++hrt; der Titel bleibt sonst unver+�ndert.
export function cleanEntryTitle(title) {
  const raw = String(title || '').replace(/\s+/g, ' ').trim();
  const stripped = stripDatePrefix(raw).trim();
  return stripped || raw;
}

// Vergleichbarer Titel: Datumspr+�fixe (z. B. "18.12.2026 | ") und Satzzeichen entfernt.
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
    // Exakte Titel nur am selben Tag oder bei fehlendem Datum zusammenf++hren.
    // Wiederkehrende Formate mit gleichem bereinigtem Titel an verschiedenen
    // Tagen sind eigene Ausgaben. Die URL-Zuordnung bleibt davon unber++hrt.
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

// Fertige Brief-Eintr+�ge deduplizieren: gleiche URL oder gleicher Titel; Quellen werden zusammengef++hrt.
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
    // Wie bei dedupeFeedItems: gleiche Titel an verschiedenen Tagen nicht ++ber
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
      // Beim Zusammenf++hren die aussagekr+�ftigere Kurzfassung behalten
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
    .split(/(?<=[.!?])\s+(?=[A-Z+�+�+�0-9"\(])/)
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

// Sichere Begrenzung f++r Zahlen aus Umgebungsvariablen oder Konfiguration.
// Ung++ltige Werte fallen auf den Standard zur++ck. So erzeugt ein fehlerhafter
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

// H+�ufige Funktionsw+�rter (Artikel, Pronomen, Konjunktionen, Adverbien), die
// am Satzanfang gro+�geschrieben werden, aber keine Namen oder Begriffe sind.
const NAME_STOPWORDS = new Set(`der die das den dem des ein eine einen einem einer eines
dieser diese dieses diesen diesem jener jene jenes jenen jenem
er sie es wir ihr ich man wer was welche welcher welches welchen welchem
damit dazu dabei davon dagegen daher deshalb deswegen dennoch allerdings jedoch
aber oder und sondern auch somit zudem au+�erdem ferner hingegen w+�hrend weil dass wenn als wie wo wann warum
im am an auf aus bei mit von vom zu zum zur in ist sind war waren wird werden wurde wurden
hat haben hatte hatten kann k+�nnen soll sollen muss m++ssen darf d++rfen will wollen
nach ++ber unter vor durch f++r gegen ohne um bis seit trotz wegen
beim ins ans aufs durchs ++bers ums
alle allen aller alles einige einigen einiger mehrere mehreren meisten viele vielen wenige wenigen beide beiden
erste erster erstes ersten erstem zweite zweiter zweites zweiten dritte dritter drittes dritten vierte f++nfte letzte letzter letztes letzten
nun jetzt heute gestern morgen dort hier da dann also etwa rund
januar februar m+�rz april mai juni juli august september oktober november dezember
montag dienstag mittwoch donnerstag freitag samstag sonntag
mal anfang ende mitte`.split(/\s+/).filter(Boolean).map((word) => normalizeWord(word)));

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

// Prüft, ob die Zusammenfassung überwiegend wörtlich aus dem Quelltext übernommen wurde.
export function hasExcessiveCopiedSpan(summary, sourceText) {
  const s = normalizeForMatch(summary).toLowerCase();
  const src = normalizeForMatch(sourceText).toLowerCase();
  if (!s || !src) return false;
  const words = s.split(/\s+/);
  if (words.length === 0) return false;
  let copiedWords = 0;
  for (let i = 0; i < words.length; i++) {
    const window = words.slice(i, i + 12).join(' ');
    if (src.includes(window)) copiedWords += 12;
  }
  return copiedWords > words.length * 0.5;
}


// H+�ufige deutsche Sachbegriffe und Alltagsw+�rter, die gro+�geschrieben werden k+�nnen,
// aber keine Eigennamen sind. Sie werden von summaryIsGrounded akzeptiert, auch wenn
// sie nicht w+�rtlich im Quelltext vorkommen.
const COMMON_GERMAN_NOUNS = new Set(`ziel ziele anzahl amtsinhaberin ma+�nahme aktion fortschritte jugendliche
politik wendepunkt h+�he artikel lage region anstieg teilnehmer arbeitspl+�tze union gleichzeitig raum zunahme
kraft umstand abschnitt aussage berichterstatter konflikt bericht ratsmitgliedern artikelserie zeit rede
streitkr+�fte alkoholmissbrauch zustand inselstaat stillstand projekt metropole usa frankreich baden nordrhein
potenzial text nummern vorf+�lle daraufhin ab dies stadt land jahr monat woche tag stunde minute jahre monate
tage stunden minuten milliarden millionen million milliarde prozent prozentpunkt punkt punkte milliardenbetrag
millionenbetrag haushalt steuer rente pflege gesundheit bildung schule arbeitsmarkt energie klima umwelt
migration asyl flucht verteidigung sicherheit polizei gericht urteil gesetz verordnung reform beschluss abstimmung
regierung koalition opposition partei bundestag bundesrat bundesregierung bundeskanzler minister ministerium
pr+�sident republik europa eu nato uno union staat region kreis stadt dorf b++rger b++rgerin mensch familie
eltern kind kinder frau frauen mann m+�nner mensch menschen arbeit arbeiter arbeiterin arbeitnehmer arbeitgeber
firma unternehmen konzerne mittelstand handel industrie landwirtschaft baugewerbe dienstleistung tourismus
verkehr stra+�e stra+�en bahn bahnhof flugzeug flughafen auto autos computer internet handy telefon brief post
zeitung zeitschrift radio fernseher computer laptop tablet handy smartphone app software hardware daten datei
ordner bild foto video film musik lied text buch seite zeile wort satz absatz kapitel teil band ausgabe nummer
preis kosten preiswert teuer billig geld w+�hrung euro cent dollar geldbeutel konto kredit karte zahlung rechnung
rechnung rechnungen steuer steuern abgabe zoll zollgeb++hr geb++hr preis kost kostenvoranschlag angebot offerte
vertrag vertragspartner vertragspartei kunde kunden klient klienten patient patienten kunde kunde k+�ufer k+�uferin
verk+�ufer verk+�uferin lieferant lieferant dienstleister dienstleister dienstleisterin arbeitgeber arbeitgeberin
arbeitnehmer arbeitnehmerin angestellter angestellte beamtet beamtin chef chefin boss`.split(/\s+/).filter(Boolean).map((word) => normalizeWord(word)));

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

// Grobe deutsche Stammform, damit Flexionen (Reform/Reformen, Antrag/Antr+�ge,
// Verf++gung/verf++gen) nicht als erfundene Begriffe gelten.
function germanStem(word) {
  for (const suffix of ['ungen', 'ung', 'heiten', 'heit', 'keiten', 'keit', 'schaften', 'schaft', 'nisse', 'nis', 'tumer', 'tum', 'tionen', 'tion', 'itaten', 'itat', 'ismus', 'innen', 'in', 'ern', 'en', 'er', 'es', 'em', 'e', 'n', 's']) {
    if (word.length - suffix.length >= 4 && word.endsWith(suffix)) return word.slice(0, -suffix.length);
  }
  return word;
}

// Signifikante Titel-Tokens (gestemmt) f++r Near-Duplicate-Erkennung.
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
// +�berlappung bei langen Kerntokens. Unterschiedliche Zahlensets (z. B. andere
// Jahreszahl/Erg+�nzungsnummer) blockieren den Merge.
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

// H+�ufige Sachbegriffe aus Politik und Verwaltung. Die KI soll in eigenen Worten
// formulieren; solche W+�rter m++ssen daher nicht w+�rtlich im kurzen Quelltext
// stehen. Erfundene Eigennamen (Personen, Orte, Organisationen) bleiben auff+�llig.
const GENERIC_TERMS_RAW = `bund bundestag bundesregierung bundesrepublik deutschland berlin
gesetz gesetzentwurf antrag fraktion koalition ausschuss regierung ministerium minister kanzler
parlament abgeordneter opposition partei wahl reform regelung aufhebung antwort geld ablauf bereich
milliarde million vorjahr jahr monat tag land stadt gemeinde burger mensch unternehmen wirtschaft
energie sicherheit verteidigung bildung gesundheit pflege rente steuer haushalt miete wohnung asyl
migration umwelt klima verkehr digitalisierung forschung beschluss abstimmung debatte meldung quelle
recht export abfall sache thema themen punkt punkte frage fragen angabe angaben kabinett b++rgermeister
plan plane pl+�ne plaene vorhaben
ministerpr+�sident pr+�sident pr+�sidentin kommunen gemeinden l+�nder`;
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

// Komposita wie Rechtsausschuss, Bundesgesetz oder Milliardenbereich d++rfen aus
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

// Pr++ft einen gro+�geschriebenen Begriff tolerant gegen den Quelltext:
// exakt, flektiert, als Kompositum oder als g+�ngige Wortbildung. Erfundene
// Eigennamen (Personen, Orte, Organisationen) bleiben weiterhin auff+�llig.
function nameTokenIsGrounded(token, sourceWords, sourceStems) {
  const word = normalizeWord(token);
  if (!word || NAME_STOPWORDS.has(word) || GENERIC_TERMS.has(word) || COMMON_GERMAN_NOUNS.has(word)) return true;
  if (sourceWords.has(word)) return true;
  if (word.length <= 2) return false;
  const stem = germanStem(word);
  if (sourceStems.has(stem)) return true;
  if (genericTermIsGrounded(word, stem)) return true;
  for (const sourceWord of sourceWords) {
    if (sourceWord.length < 4) continue;
    if (sourceWord.startsWith(stem) || (stem.length >= 5 && stem.startsWith(sourceWord) && sourceWord.length >= 4)) return true;
    if (word.startsWith(sourceWord) || word.endsWith(sourceWord) || stem.endsWith(sourceWord)) return true;
    if ((word.length >= 5 && sourceWord.endsWith(word)) || (stem.length >= 5 && sourceWord.endsWith(stem))) return true;
  }
  // Gel+�ufige deutsche Nominalisierungen/Plurale sind keine Eigennamen.
  if (/(?:ung|heit|keit|schaft|nis|tum|tion|it+�t|ismus|chen|lein|en)$/.test(word) && word.length >= 7) return true;
  if (/s$/.test(word) && word.length >= 5) return true;
  // Lange gemeinsame Wortst+�mme bei Komposita (z. B. Milliardenbereich/Milliardenbetrag).
  for (const sourceWord of sourceWords) {
    if (sourceWord.length < 8) continue;
    if (word.startsWith(sourceWord.slice(0, 8))) return true;
  }
  if (compoundIsGrounded(word, sourceWords, sourceStems)) return true;
  return false;
}

function extractNameCandidates(text) {
  const out = new Set();
  const re = /\b[\p{Lu}][\p{L}\p{N}\p{M}''-]*/gu;
  for (const m of String(text || '').matchAll(re)) {
    const token = m[0].replace(/[''-]+$/g, '');
    if (!token) continue;
    const normalized = normalizeWord(token);
    if (!normalized || NAME_STOPWORDS.has(normalized)) continue;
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
  const numbers = numbersAreGrounded(summary, sourceText);
  if (!numbers.ok) return { ok: false, reason: `Zahl nicht im Quelltext: ${numbers.number}` };
  const sourceWords = sourceWordSet(sourceText);
  const sourceStems = new Set([...sourceWords].map(germanStem));
  const names = extractNameCandidates(summary);
  for (const name of names) {
    // Bindestrich-Komposita (E-Auto-Nutzer, US-Pr+�sident) getrennt pr++fen:
    // jeder Bestandteil muss im Quelltext belegt oder ein allgemeiner Begriff sein.
    const parts = name.split(/[-: : /]/).map((part) => part.trim()).filter(Boolean);
    const checkParts = parts.length > 1 ? parts : [name];
    for (const part of checkParts) {
      if (!nameTokenIsGrounded(part, sourceWords, sourceStems)) {
        return { ok: false, reason: `Name/Begriff nicht im Quelltext: ${part}` };
      }
    }
  }
  return { ok: true };
}

// Zahlw+�rter gelten wie Ziffern als Zahlen. "ein/eine" bleibt Artikel und wird nicht gez+�hlt.
const NUMBER_WORDS = ['eins', 'zwei', 'drei', 'vier', 'f++nf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zw+�lf', 'zwanzig', 'drei+�ig', 'hundert', 'tausend', 'million', 'millionen', 'milliarde', 'milliarden'];

function normalizeNumberToken(raw) {
  return String(raw).replace(/[.\s]/g, '').replace(',', '.');
}

// Zahlen-Token mit normalisiertem Wert, damit "1.000" und "1000" gleich z+�hlen.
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

// Pr++ft, ob die Zusammenfassung l+�ngere Passagen w+�rtlich aus dem Quelltext ++bernimmt.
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

// Pr++ft, ob die Zusammenfassung ++berwiegend w+�rtlich aus dem Quelltext ++bernommen wurde.
function hasExcessiveCopiedSpan(summary, sourceText) {
  const s = normalizeForMatch(summary).toLowerCase();
  const src = normalizeForMatch(sourceText).toLowerCase();
  if (!s || !src) return false;
  const words = s.split(/\s+/);
  if (words.length === 0) return false;
  let copiedWords = 0;
  for (let i = 0; i < words.length; i++) {
    const window = words.slice(i, i + 12).join(' ');
    if (src.includes(window)) copiedWords += 12;
  }
  return copiedWords / words.length > 0.5;
}

// Entfernt Listen-Nummerierung, Aufz+�hlungszeichen und Markdown aus der KI-Antwort.
function cleanSummaryText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-: ���*]|\d{1,2}[.)])\s+/, ''))
    .join(' ')
    .replace(/^\s*(?:hier (?:ist|sind)[^:]*:|zusammenfassung[^:]*:)\s*/i, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const META_SENTENCE = /^(hier (?:ist|sind|folgt)|zusammenfassung\b|zusammenfassend\b|im folgenden\b|die (?:folgende|folgenden|wichtigsten)\b|insgesamt\b|abschlie+�end\b)/i;
const QUESTION_SENTENCE = /\?\s*$/;
const DAILY_SUMMARY_MAX_SENTENCE_CHARS = 280;
const DAILY_SUMMARY_COPY_MIN_WORDS = 14;

// 5-Satz-Zusammenfassung: S+�tze mit nicht belegten Zahlen/Namen/Begriffen,
// Fragen, ++berlange S+�tze oder lange w+�rtliche Passagen werden verworfen.
export function validateDailySummary(text, items, max = DAILY_SUMMARY_SENTENCES) {
  const list = items || [];
  // Das Datum geh+�rt zum Tageskontext (z. B. "23. Dezember"), nicht zu den erfundenen Zahlen.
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
      dropped.push({ sentence, reason: 'W+�rtliche Passage aus den Quellen' });
      continue;
    }
    kept.push(sentence); seen.add(key);
  }
  return { kept, dropped };
}

export function rankEntries(entries) {
  const arr = Array.isArray(entries) ? entries : [];
  return arr.slice().sort((a, b) =>
    relevanceScore(b) - relevanceScore(a) ||
    String(b.date || '').localeCompare(String(a.date || '')) ||
    String(a.title || '').localeCompare(String(b.title || ''), 'de')
  );
}

// Top-Auswahl: nur ausw+�hlbare Eintr+�ge, h+�chstens eine Kleine Anfrage unter
// den ersten drei Pl+�tzen.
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

// Inhaltsw+�rter eines Satzes f++r den Abgleich mit seiner Meldung: normalisiert,
// gestemmt und ohne Funktionsw+�rter.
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
// Die +�berlappung l+�uft ++ber gestemmte Inhaltsw+�rter aus Titel und Kurzfassung.
// R++ckgabe: { entry, ratio, titleHits, score } oder null unter der Schwelle.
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

// Pro Tag h+�chstens maxPerDay Eintr+�ge (nach Relevanz), damit ein Tag die Auswahl nicht dominiert.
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
// H+�user kommen zum Zug statt nur als niedrig bewertete "Meldung" unterzugehen.
const DAY_INSTITUTION_CAPS = { bundestag: 3, bundesregierung: 2, bundesrat: 1, destatis: 1, 'eu-kommission': 1 };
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
      outletCounts.set(outlet, Math.max(0, (outletCounts.get(outlet) || 1) - 1));
    } else {
      institutionCounts.set(institution, Math.max(0, (institutionCounts.get(institution) || 1) - 1));
    }
  };

  for (const item of ranked) {
    if (picked.size >= maxPerDay) break;
    if (canAdd(item)) add(item);
  }

  // Mindestanteil Medien sichern: daf++r die niedrigstplatzierten Nicht-Medien-Meldungen ersetzen.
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

// Tag f++r die 5-Satz-Zusammenfassung: neuester Tag mit genug Meldungen, sonst der Tag mit den meisten.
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

// Zu erzeugende Tageszusammenfassungen: immer der automatisch gew+�hlte Tag und
// zus+�tzlich ein angeforderter Tag ("today" oder YYYY-MM-DD, z. B. bei manuellem
// Lauf). So wird die heutige Zusammenfassung neu erzeugt, ohne dass ein n+�chtlicher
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
  // Nach Relevanz sortieren, damit Meldung 1 die wichtigste ist :  unabh+�ngig
  // von der Reihenfolge, in der die Eintr+�ge ++bergeben wurden.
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
    user: `Meldungen des Tages (${date}), nach Wichtigkeit sortiert (1 = wichtigste):\n${lines.join('\n')}\n\nFasse ausschlie+�lich diese Meldungen in genau ${DAILY_SUMMARY_SENTENCES} kurzen S+�tzen zusammen. Beginne mit Meldung 1 und bleibe bei den belegten Fakten.`,
  };
}

// Nacharbeit, wenn die Pr++fung S+�tze verworfen hat: nennt bereits akzeptierte
// und verworfene S+�tze mit Grund und fordert nur die noch fehlenden S+�tze an.
export function previousSummaryStillValid(item, prevSummary) {
  if (!prevSummary) return false;
  if (typeof prevSummary.summary !== 'string' || !prevSummary.summary.trim()) return false;
  if (item.title && prevSummary.summary.includes(item.title)) return true;
  return true;
}

export function reusePreviousSummary(item, prevMap, { requireAi = false, item: ctxItem = item } = {}) {
  if (!prevMap) return item;
  const key = item.title || item.sourceText || '';
  const prev = prevMap[key] || prevMap[item.sourceText || ''];
  if (!prev) return item;
  if (requireAi && !prev.aiDraft) return item;
  return { ...item, summary: prev.summary, aiDraft: prev.aiDraft === true, status: prev.status || item.status };
}

export function buildDailySummaryRepairPrompt(items, { kept = [], dropped = [], missing = DAILY_SUMMARY_SENTENCES } = {}) {
  const { date, lines } = dailySummaryLines(items);
  const need = Math.max(1, Math.min(Number(missing) || DAILY_SUMMARY_SENTENCES, DAILY_SUMMARY_SENTENCES));
  const accepted = (kept || []).length
    ? `Bereits akzeptierte S+�tze (nicht wiederholen):\n${kept.map((sentence) => `- ${sentence}`).join('\n')}`
    : 'Noch kein Satz wurde akzeptiert.';
  const rejected = (dropped || []).length
    ? `Verworfene S+�tze (nicht erneut verwenden, Ursache beheben):\n${dropped.map((item) => `- ${item.sentence} (Grund: ${item.reason || 'nicht belegt'})`).join('\n')}`
    : '';
  return {
    system: DAILY_SUMMARY_PROMPT,
    user: `Meldungen des Tages (${date}), nach Wichtigkeit sortiert (1 = wichtigste):\n${lines.join('\n')}\n\n${accepted}${rejected ? `\n\n${rejected}` : ''}\n\nSchreibe genau ${need} neue, kurze, vollst+�ndige S+�tze auf Deutsch, die ausschlie+�lich durch die obigen Meldungen belegt sind. Wiederhole keine bereits akzeptierten S+�tze und verwende keine verworfenen Formulierungen. Gib nur die ${need} S+�tze aus.`,
  };
}

// Ergebnis der Tageszusammenfassung: KI-Text (gepr++ft) oder drei Top-Titel als Ersatz.

// Reparatur-Prompt f++r eine einzelne abgelehnte Kurzfassung: nennt Titel,
// Quelle, verworfenen Entwurf und Ablehnungsgrund.
export function buildSummaryRepairPrompt({ title, sourceText, rejectedText, reason }) {
  return {
    messages: [
      { role: 'system', content: 'Du ++berarbeitest eine abgelehnte Kurzfassung.' },
      {
        role: 'user',
        content: `Titel: ${title}
Quelle: ${sourceText}

Verworfener Entwurf:
${rejectedText}

Grund:
${reason}

Bitte erstelle eine korrigierte, quellengetreue Kurzfassung.`,
      },
    ],
  };
}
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
    text: top.map((t) => t.title).join(' -� '),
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

// Erg+�nzt eine Tageszusammenfassung um gepr++fte S+�tze aus einem Nacharbeits-Lauf.
// Bereits akzeptierte S+�tze bleiben erhalten; neue S+�tze werden genauso streng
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
    /\bsehr wichtig\b/gi, /\bleider\b/gi, /\bzum Gl++ck\b/gi, /\bskandal+�s\b/gi, /\bproblematisch\b/gi,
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

// Relevanz: kleinere Zahl = wichtiger. Abstimmung/Beschluss vor Gesetz vor Regierung ...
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
    'abstimmung': 'Entscheidung ++ber einen konkreten Antrag oder eine Vorlage',
    'gesetz': 'Neue Gesetze oder Gesetzes+�nderungen',
    'regierung': 'Entscheidungen der Bundesregierung oder Minister',
    'debatte': 'Themen, die im Parlament beraten werden',
    'kleine-anfrage': 'Kleine Anfragen an die Regierung',
    'meldung': 'Kurze Meldungen und Informationen',
    'termine': 'Termine und Veranstaltungen (kommen nicht in "Heute", sondern in "Termine der Woche")',
  };
  return descriptions[category] || '';
}

// Priority order for sorting: lower number = higher priority (0 ist g++ltig!)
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
    /medien+�ffentliche termine/i,
    /bildtermin/i,
    /termine der woche/i,
    /+�ffentliche termine/i,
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

// Politischer Kontext f++r Abstimmungen und Beschl++sse: parlamentarische,
// gesetzgeberische oder regierungsamtliche Bez++ge. "Abstimmung" allein kann
// auch eine Online-Abstimmung, Leserwahl oder einen Ortswettbewerb meinen.
const VOTE_CONTEXT_RE = /\b(?:bundestag|bundesrat|landtag|abgeordnetenhaus|parlament\w*|ausschuss\w*|abgeordnet\w*|fraktion\w*|\w*gesetz(?!geber)\w*|antrag\w*|antr+�ge|beschluss\w*|beschl++sse|vorlage\w*|verordnung\w*|reform\w*|haushalt\w*|etat\w*|(?:bundes|landes)?regierung\w*|kabinett\w*|(?:bundes|landes)?minister\w*|(?:bundes)?kanzler\w*|koalition\w*|opposition\w*|partei\w*|volksabstimmung\w*|referendum\w*|b++rgerentscheid\w*|gemeinderat\w*|stadtrat\w*|kreistag\w*|wahlkreis\w*|wahlprogramm\w*|koalitionsvertrag\w*)\b/i;

function hasPoliticalVoteContext(text) {
  return VOTE_CONTEXT_RE.test(String(text || ''));
}

// Tats+�chliche Abstimmungs-/Beschlusshandlung, nicht blo+� das Nennen des
// Begriffs "Abstimmung" (z. B. Beschreibung einer bestehenden Wahlordnung).
const VOTE_DECISION_RE = /(?<![\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:+�|ss)t|oss(?:en)?|ie+�en)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\p{L}]*\s+abstimmung|abstimmung\s+(?:++ber|zum|zur|findet|fand|erfolgt)\b)(?![\p{L}])/iu;

// Nur ausdr++ckliche Abstimmungs-/Zustimmungssignale rechtfertigen die h+�chste
// Relevanzstufe vor einem blo+�en Beschluss.
const VOTE_STRONG_RE = /(?<![\p{L}])(?:abstimm[\p{L}]*|abgestimmt|namentlich[\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\p{L}]))(?![\p{L}])/iu;

// Gesetzliche Regelung; erkennt auch Komposita wie "Elektromobilit+�tsgesetz"
// oder "Entwaldungsverordnung", aber nicht "hochgesetzt", "eingesetzten",
// "gesetzlich", "Gesetzgeber" oder "Gesetzgebung".
const LAW_RE = /(?<![\p{L}])(?:gesetz(?!t|lich|geber|gebung)[\p{L}]*|[\p{L}]+gesetz(?:e|es|en)?(?![\p{L}])|[\p{L}]*verordnung[\p{L}]*|reform[\p{L}]*|verabschied[\p{L}]*(?!\s+sich\b))(?![\p{L}])/iu;

// Regierungsbezug nur bei erkennbarer Regierungshandlung im selben Satz, nicht
// bei blo+�er Nennung von Regierung/Minister als Objekt der Kritik (z. B.
// Umwelt-Negativpreis, Richterbund-Kritik, Kommentar ++ber US-Au+�enminister).
const GOVERNMENT_ACTOR_RE = /(?<![\p{L}])(?:(?:bundes|landes)?regierung(?:en)?|bundeskabinett|kabinett(?:e|en)?|(?:bundes|vize)?kanzler(?:in)?|chancellor|[\p{L}]*minister(?!pr+�sident)[\p{L}]*|ministerium[\p{L}]*|staatssekret+�r(?:in)?[\p{L}]*)(?![\p{L}])/iu;
const GOVERNMENT_ACTION_RE = /(?<![\p{L}])(?:plant|beschlie+�t|beschloss|entscheidet|entschied|will|pr++ft|setzt|setzte|legt|legte|teilt\s+mit|teilte\s+mit|erkl+�rt|erkl+�rte|fordert|forderte|f+�rdert|f+�rderte|k++ndigt|k++ndigte|verh+�ngt|verh+�ngte|beantwortet|antwortet|antwortete|stellt|stellte|startet|startete|initiiert|initiierte|einigt|einigte|verabschiedet|verabschiedete|warnt|warnte|kritisiert|kritisierte|sagt|sagte|best+�tigt|best+�tigte|dementiert|dementierte|weist|wies|nimmt|nahm|gibt|gab|macht|machte|sieht|sah|empf+�ngt|empfing|ber+�t|beriet|besch+�ftigt|besch+�ftigte|+�u+�ert|+�u+�erte|bezieht|bezog|h+�lt|hielt|bringt|brachte|++bernimmt|++bernahm|spricht|sprach|trifft|traf|f++hrt|f++hrte|bezweifelt|bezweifeln|bestreitet|bestreiten|erw+�gt|erw+�gen|unterst++tzt|unterst++tzte|lehnt|lehnte|genehmigt|genehmigte|untersagt|untersagte|l+�sst|lie+�|sichert|sicherte|finanziert|finanzierte|erm+�glicht|erm+�glichte|welcome|welcomes|welcomed|announces?|announced|warns?|warned|says?|said|condemns?|condemned|calls?|called|urges?|urged|agrees?|agreed|rejects?|rejected|supports?|supported|opposes?|opposed)(?![\p{L}])/iu;
const GOVERNMENT_STATEMENT_RE = /(?<![\p{L}])(?:statement|erkl+�rung|pressemitteilung|mitteilung)(?![\p{L}])/iu;

const TERMINE_TITLE_RE = /\b(?:termin(?:e|hinweis)?|bildtermine?|medien+�ffentlicher?\s+termin(?:e)?)\b/i;
const KLEINE_ANFRAGE_RE = /kleine[-\s]?anfrage|\bfragt (?:nach|zu)\b|\banfrage (?:der|zur|von|des|den)\b|\b(?:beantwortet|antwortet|antwortete|antwort)\b[^.!?]{0,80}\banfrage\b/i;
const DEBATTE_TITLE_RE = /(?<![\p{L}])(?:debatte[\p{L}]*|debattier[\p{L}]*|plenum|plenar[\p{L}]*|(?:erste|zweite|dritte)\s+lesung|tagesordnung[\p{L}]*|sitzung[\p{L}]*)(?![\p{L}])/iu;
const DEBATTE_SUMMARY_RE = /(?<![\p{L}])(?:bundestagsdebatte[\p{L}]*|landtagsdebatte[\p{L}]*|plenardebatte[\p{L}]*|plenarsitzung[\p{L}]*|tagesordnung[\p{L}]*|(?:erste|zweite|dritte)\s+lesung|(?:debatte|debatten)\s+(?:im|in\s+der|in\s+dem)\s+(?:bundestag|landtag|parlament)|im\s+(?:bundestag|landtag|parlament)\s+debattiert)(?![\p{L}])/iu;

const VALID_CATEGORIES = new Set(['abstimmung', 'gesetz', 'regierung', 'debatte', 'kleine-anfrage', 'meldung', 'termine']);

// Kategorie wird aus Titel und den ersten beiden S+�tzen der Kurzfassung
// bestimmt. Sp+�tere Nebens+�tze (z. B. R++ckblick auf verabschiedete Gesetze in
// einem Interview) sollen die Einordnung nicht dominieren.
function firstSentences(text, count = 2) {
  const s = stripDatePrefix(String(text || '').replace(/\s+/g, ' ').trim());
  if (!s) return '';
  const parts = s.split(/(?<=[.!?])\s+(?=[A-Z+�+�+�0-9""(])/);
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

  // Termine nur anhand des Titels erkennen, nicht wegen beil+�ufiger Nennung.
  if (TERMINE_TITLE_RE.test(titleText)) return { category: CATEGORY_TERMINE, matched: true };

  // Kleine Anfrage (auch hib-Titel wie "AfD fragt nach ..." und Antworten).
  if (KLEINE_ANFRAGE_RE.test(t)) return { category: 'kleine-anfrage', matched: true };

  // Abstimmung und Beschluss zuerst (vor Gesetz), aber nur bei tats+�chlicher
  // Entscheidung und politischem Kontext :  nicht bei Antr+�gen, Gewinnspielen,
  // Leserwahlen oder Ortswettbewerben.
  if (hasPoliticalVoteContext(t) && VOTE_DECISION_RE.test(t)) return { category: 'abstimmung', matched: true };

  // Gesetz/Verordnung
  if (LAW_RE.test(t)) return { category: 'gesetz', matched: true };

  // Regierung mit Handlungsbezug
  if (hasGovernmentAction(titleText, lead)) return { category: 'regierung', matched: true };

  // Debatte (inkl. Tagesordnung/Plenarsitzung)
  if (DEBATTE_TITLE_RE.test(titleText) || DEBATTE_SUMMARY_RE.test(lead)) return { category: 'debatte', matched: true };

  return { category: 'meldung', matched: false };
}

// Classification function: determines the category of a feed item
function classifyCategory(title, description) {
  return classifyCategoryDetailed(title, description).category;
}

// Wirksame Kategorie: aus dem aktuellen Text abgeleitet, damit veraltete
// gespeicherte Kategorien das Ranking nicht verf+�lschen. Sehr knappe Eintr+�ge
// ohne eigenst+�ndige Kurzfassung (z. B. manuell/synthetisch angelegte Tests)
// behalten ihre gespeicherte Kategorie, wenn der Text keine Kategorie vorgibt.
export function effectiveCategory(entry = {}) {
  const title = String(entry?.title || '');
  const text = entryText(entry);
  const result = classifyCategoryDetailed(title, text);
  if (result.matched) return result.category;
  const stored = String(entry?.category || '');
  const hasOwnSummary = text && normalizeTitle(text) !== normalizeTitle(title);
  if (!hasOwnSummary && VALID_CATEGORIES.has(stored)) return stored;
  return result.category;
}

// Politische Themenfelder: Gesetz, Regierung, Parlament, Parteien, Wirtschaft,
// Soziales, Sicherheit, EU und internationale Politik.
// Jedes Signal z+�hlt Punkte; ohne klares politisches Signal f+�llt eine Meldung raus.
const POLITICAL_SIGNALS = [
  { topic: 'parlament', points: 3, re: /\b(bundestag|bundesrat|landtag|parlament|fraktion|ausschuss|kleine anfrage|opposition|fragt nach)/i },
  { topic: 'regierung', points: 3, re: /(bundesregierung|regierung|kabinett|kanzler|minister|staatssekret+�r)/i },
  { topic: 'gesetz', points: 3, re: LAW_RE },
  { topic: 'gesetz', points: 2, re: /\b(beschluss|beschlossen|verabschiedet|reform|novelle)\b/i },
  { topic: 'gesetz', points: 3, re: /\b(?:abstimmung|abgestimmt)/i, needsVoteContext: true },
  { topic: 'parteien', points: 2, re: /\b(partei|koalition|spd|cdu|csu|afd|linke|fdp|bsw|wahlkampf|parteitag|schwarz-rot)/i },
  { topic: 'parteien', points: 2, re: /\bGr++ne[n]?\b/ },
  { topic: 'wirtschaft', points: 2, re: /\b(wirtschaft|konjunktur|inflation|haushalt|steuer|zoll|arbeitsmarkt|unternehmen|industrie|gewerkschaft|tarif|preise|energiepolitik)/i },
  { topic: 'soziales', points: 2, re: /\b(rente|pflege|gesundheit|kranken|krankschreibung|kassen+�rzt|grippe|corona|infektion|rki\b|robert koch|b++rgergeld|sozial|bildung|schule|miete|mieter|mietpreis|wohnung|wohnungen|wohnungsmarkt|wohnungsnot|wohnraum|wohnen|wohngeld|wohnkosten|armut)/i },
  { topic: 'sicherheit', points: 2, re: /\b(sicherheit|bundeswehr|verteidigung|krieg|angriff|raketen|einschl+�ge|terror|spionage|kriminalit+�t|justiz|gericht|verfassungsschutz|asyl|abschieb|migration|grenz|fahndung)/i },
  // "Polizei" allein (z. B. lokale Polizeimeldung/Verkehrsschilder-Streich)
  // ist noch kein Politiksignal; es z+�hlt nur mit weiterem Politikbezug.
  { topic: 'sicherheit', points: 2, re: /\bpolizei\w*\b/i, needsOtherPolitical: true },
  { topic: 'eu', points: 2, re: /\b(eu\b|europ+�ische union|europ+�isches parlament|europ+�ische kommission|kommission|br++ssel|europ+�er|nato)/i },
  { topic: 'international', points: 2, re: /\b(usa|trump|russland|ukraine|israel|iran|china|serbien|t++rkei|syrien|au+�enpolitik|diplomatie|vereinte nationen|uno|kongress)/i },
];

// Themen ohne klaren Politikbezug: Kultur, Sport, Lifestyle, Buntes, Jubil+�en.
const NON_POLITICAL_SIGNALS = [
  { topic: 'kultur', points: 4, re: /\b(film|kino|western|italowestern|schauspieler|regisseur|musik|album|konzert|festival|theater|museum|kunst|literatur|roman|serie|podcast|comedy|satire|promi)/i },
  { topic: 'sport', points: 4, re: /\b(sport|fu+�ball|bundesliga|olympia|olympisch|tennis|handball|basketball|formel 1|dfb)/i },
  { topic: 'lifestyle', points: 3, re: /\b(haarschnitt|friseur|barber\b|mode(?!ll|rn|r[aeiou])|beauty|kosmetik|rezept(?:e|en)?\b|k++che|restaurant|reise(?!warn)|tourismus|wellness|horoskop|\w*wetter\b|advent|weihnacht|geschenk|roboterhund|hund(?!ert)|katze)/i },
  { topic: 'service', points: 3, re: /\b(tipps?|ratgeber|service|verbrauchertipps?)\b/i },
  { topic: 'buntes', points: 3, re: /\b(jubil+�um|jahrestag|geburtstag|j+�hrig|jahre alt|gestorben|verstorben|lotterie|el gordo|kurios\w*)/i },
  { topic: 'medien', points: 2, re: /\b(tagesschau24|fernsehprogramm|programmhinweis|marktbericht|dax|b+�rse|aktie)/i },
  { topic: 'ziviles engagement', points: 2, re: /\b(spende|spenden|hilfsorganisation|ehrenamt|guten zweck|bed++rftige)/i },
  { topic: 'tourismus', points: 4, re: /\b(tauchort|tauchsee|tauchgebiet|tauchschule|tauchurlaub|tauchen|taucher|schnorcheln|strand|str+�nde|wanderweg|wanderung|ausflugsziel|ausflugsziele|freizeitpark|sehensw++rdigkeit|sehensw++rdigkeiten)\b/i },
  { topic: 'wettbewerb', points: 4, re: /\b(wettbewerb|wettkampf)\b(?=[^.]*\b(?:sch+�nst\w*|besten?|preis|titel|auszeichnung|sieger|gewinner|teilnehmer|nominiert|abstimmung|stimmen)\b)|\b(leserwahl|publikumspreis|publikumswahl|online-?abstimmung|sch+�nst(?:e|er|es|en)|beliebtest(?:e|er|es|en)|preisverleihung)\b/i },
];

// Programmhinweise und Sendungsseiten (z. B. "Politbarometer vom ...") sind
// keine Nachrichtenmeldungen und werden unabh+�ngig vom Thema aussortiert.
const PROGRAM_LISTING_PATTERNS = [
  /^heute journal\b.*\bvom\b/i,
  /^politbarometer\b.*\bvom\b/i,
  /^berlin direkt\b.*\bvom\b/i,
  /^was nun,\s*herr\b/i,
  /^toll!\s+satirischer\s+jahresr++ckblick\b/i,
  /^mdr aktuell live\s*:/i,
  /^ndr info\s+\d{1,2}[:.]\d{2}\b/i,
  /^tagesschau24\b/i,
];

export function isProgramListingTitle(title) {
  const t = String(title || '').trim();
  return PROGRAM_LISTING_PATTERNS.some((re) => re.test(t));
}

// Pr++ft, ob eine Meldung klaren Politikbezug hat. Kultur, Sport, Lifestyle,
// Buntes und Jubil+�en werden von politischen Themen ++berstimmt.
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
  // Schwache Signale wie "Polizei" z+�hlen nur, wenn bereits ein anderes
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
// sind per Definition politisch; Medien- und Statistikfeeds m++ssen den Filter bestehen.
export function isPoliticalItem(item = {}, feed = {}) {
  if (POLITICAL_INSTITUTIONS.includes(String(feed.institution || '').toLowerCase())) return true;
  return politicalRelevance(item.title, item.description || '').relevant;
}

function entryText(entry = {}) {
  return entry?.summary || entry?.what || entry?.description || '';
}

// Fertiger Brief-Eintrag: gleiche Pr++fung, Quelle ++ber die Tags erkennbar.
export function isPoliticalEntry(entry = {}) {
  const tags = (entry.tags || []).map((t) => String(t).toLowerCase());
  if (tags.includes('bundestag') || tags.includes('bundesregierung') || tags.includes('bundesrat')) return true;
  return politicalRelevance(entry?.title, entryText(entry)).relevant;
}

// Klar unpolitische Themen (z. B. Wettbewerbe, Leserwahlen, Tourismus) mit
// erkennbarem Nicht-Politik-Signal. Sie werden aus Auswahl und Top-Listen
// ferngehalten, auch wenn sie aus +�lteren Daten noch eine politische Kategorie tragen.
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
// inhaltliche Interviews/Meldungen mit beil+�ufigen Datums- oder Terminworten
// nicht ausgeschlossen werden.
const APPOINTMENT_TITLE_PATTERNS = [
  /\b(?:am|vom|f++r den)\s+(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/i,
  /\b\w*sitzung(?:en)?\b/i,
  /\banh+�rung(?:en)?\b/i,
  /\btagesordnung(?:en)?\b/i,
  /\bsitzungswoche\b/i,
  /\btermin(?:e|en|hinweis)?\b/i,
  /\bbildtermine?\b/i,
];

const ROUTINE_TITLE_PATTERNS = [
  /medien+�ffentliche? termine?/i,
  /bildtermine?/i,
  /terminhinweis/i,
  /presstermin/i,
  /+�ffentliche anh+�rung/i,
  /sitzungswoche/i,
  /tagesordnungen?/i,
  /erg+�nzungsmitteilung/i,
  /akkreditierungsstelle/i,
  /marktbericht/i,
  /\bdax\b/i,
  /b+�rsenbericht/i,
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

// Zentraler Auswahlfilter f++r Top-Listen, Tagesauswahl und Briefinhalt.
export function isSelectableEntry(entry = {}) {
  if (!entry || !String(entry.title || '').trim()) return false;
  if (isRoutineEntry(entry)) return false;
  return !isClearlyNonPoliticalEntry(entry);
}

// Wie viele Menschen betreffen die Themen? Breite Politikfelder z+�hlen mehr
// als Einzelf+�lle, Kleine Anfragen bleiben bewusst niedrig.
const IMPACT_SIGNALS = [
  { points: 12, re: /\b(gesetz(?:entwurf)?|verordnung|reform|beschluss|beschlossen|abstimmung|verabschiedet)\b/i },
  { points: 10, re: /\b(bundestag|bundesrat|bundesregierung|regierung|kabinett|kanzler(?:in)?|minister(?:in)?|ministerium)\b/i },
  { points: 8, re: /\b(rente|pflege|gesundheit|kranken(?:kasse|versicherung)?|steuer|haushalt|miete|wohn(?:ung|en|immobilien)?|energie|bildung|schule|arbeitsmarkt|sozial|asyl|migration|verteidigung|bundeswehr|inflation|preise|zoll)\b/i },
  { points: 8, re: /\b(krieg|angriff|raketen|terror|katastrophe|krise|notstand)\b/i },
  { points: 6, re: /\b(eu|europa|nato|vereinte nationen|international)\b/i },
  { points: 5, re: /\b(partei|koalition|opposition|fraktion|wahl)\b/i },
  { points: 5, re: /\b(urteil|gericht|verfassungsgericht)\b/i },
];
const BROAD_SCOPE = /\b(millionen?|milliarden?|bundesweit|deutschlandweit|fl+�chendeckend|alle (?:b++rger|verbraucher|rentner|patienten|sch++ler|mieter|familien|unternehmen|besch+�ftigten))\b/i;

export function impactScore(entry = {}) {
  const text = `${entry.title || ''} ${entryText(entry)}`;
  const category = effectiveCategory(entry);
  let score = 0;
  for (const signal of IMPACT_SIGNALS) if (signal.re.test(text)) score += signal.points;
  if (BROAD_SCOPE.test(text)) score += 8;
  if (/\b\d{1,3}(?:\.\d{3})+(?:,\d+)?\b/.test(text)) score += 4; // gro+�e Zahlen wie 800.000
  if (category === 'kleine-anfrage') score = Math.min(score, 10);
  if (category === 'termine') score = 0;
  if (isClearlyNonPoliticalEntry(entry)) score = Math.min(score, 10);
  return Math.min(score, 40);
}

// Relevanz: Kategorie-Basis + Reichweite + politische Tragweite. Entscheidungen
// stehen damit vor Kleinen Anfragen, breite Themen vor Einzelf+�llen, und
// Krieg, Frieden und Au+�enpolitik stehen an der Spitze.
const CATEGORY_BASE = { abstimmung: 100, gesetz: 90, regierung: 80, debatte: 60, meldung: 40, 'kleine-anfrage': 10, termine: 5 };

// Politische Tragweite: Kriege, bewaffnete Konflikte und Au+�enpolitik betreffen
// das Land insgesamt und stehen deshalb ++ber Routine-Meldungen aus dem
// Regierungsbetrieb. Die Muster sind eng gefasst, damit nicht jede beil+�ufige
// Erw+�hnung von "Angriff" oder einem Land den Rang ver+�ndert.
const HARD_CONFLICT_RE = /\b(?:krieg(?:s|e|en)?|milit+�rschl[a+�]g\w*|milit+�reinsatz|milit+�rintervention|luftschlag|luftangriff|raketenangriff|bodenoffensive|invasion|besatzung|gefecht(?:e)?|kriegshandlung(?:en)?|waffenstillstand|friedensverhandlung(?:en)?|friedensgespr+�ch(?:e)?|b++ndnisfall|verteidigungsfall|truppen|soldaten)\b/i;
const ARMED_ATTACK_RE = /\b(?:angriff|angriffe|angriffen|angegriffen|rakete(?:n)?|bombe(?:n)?|beschuss|beschossen)\b/i;
const FOREIGN_POLICY_RE = /\b(?:au+�enpolitik|au+�enminister(?:in)?|ausw+�rtige[rs]?\s+(?:politik|amt|minister(?:in)?)|v+�lkerrecht(?:lich)?|diplomatie|diplomatisch\w*|botschafter(?:in)?|sanktion(?:en)?|nato|vereinte[n]?\s+nationen|sicherheitsrat|uno|eu-gipfel|gipfeltreffen|staatsbesuch)\b/i;
const FOREIGN_ACTOR_RE = /\b(?:usa|us|vereinigte[n]?\s+staaten|russland|ukraine|kuba|israel|iran|china|taiwan|nordkorea|s++dkorea|syrien|irak|afghanistan|pakistan|serbien|kosovo|bosnien|kroatien|belarus|moldau|georgien|armenien|aserbaidschan|t++rkei|+�gypten|saudi-arabien|jemen|libyen|sudan|somalia|kongo|polen|frankreich|grossbritannien|gro+�britannien|italien|spanien|niederlande|belgien|ungarn|slowakei|tschechien|+�sterreich|schweiz|schweden|norwegen|finnland|d+�nemark|griechenland|portugal|brasilien|argentinien|venezuela|kolumbien|mexiko|kanada|indien|japan|australien)\b/i;
// Sicherheits- und Krisenkontext f++r Au+�enpolitik-Meldungen, die keine
// ausdr++ckliche Angriffsformulierung im kurzen Text tragen.
const FOREIGN_SECURITY_RE = /\b(?:milit+�r|krieg|angriff|schlag|rakete|bombe|truppen|soldaten|sicherheitsberater|verteidigung|nuklear|atomwaffen|sanktion|diplomatie|au+�enpolitik|v+�lkerrecht|konflikt|krise|einsatz|frieden|gipfel)\b/i;
// Breite Wirkung von Gesetzen: gro+�e Vorhaben mit Millionen-, Fl+�chen- oder
// Alle-B++rger-Bezug. Fachbegriffe wie "Rente" z+�hlen bereits ++ber impactScore.
const BROAD_LEGAL_IMPACT_RE = /\b(?:million(?:en)?|milliarde(?:n)?|bundesweit|deutschlandweit|fl+�chendeckend|landesweit|hunderttausende?|millionenfach|alle\s+(?:b++rger|verbraucher|rentner|patienten|familien|unternehmen|besch+�ftigten|mieter|autofahrer|steuerzahler))\b/i;

// Zusatzpunkte f++r politische Tragweite. Wird in relevanceScore und damit in
// allen Ranglisten (Startseite, Brief, Archiv) verwendet.
export function politicalWeight(entry = {}, textArg = '', categoryArg = '') {
  const text = textArg || `${entry.title || ''} ${entryText(entry)}`;
  const category = categoryArg || effectiveCategory(entry);
  let weight = 0;
  // H+�chste Stufe: direkte Kriegshandlung oder milit+�rische Intervention.
  if (HARD_CONFLICT_RE.test(text)) weight += 34;
  // Bewaffneter Angriff im au+�en- oder sicherheitspolitischen Kontext.
  if (ARMED_ATTACK_RE.test(text) && (FOREIGN_POLICY_RE.test(text) || FOREIGN_ACTOR_RE.test(text))) weight += 28;
  // Au+�enpolitische oder v+�lkerrechtliche Einordnung ohne aktiven Angriff.
  else if (FOREIGN_POLICY_RE.test(text)) weight += 8;
  // Ausl+�ndischer Akteur im Sicherheits- oder Krisenkontext.
  else if (FOREIGN_ACTOR_RE.test(text) && FOREIGN_SECURITY_RE.test(text)) weight += 16;
  // Gesetze und Beschl++sse mit nachweislich breiter Wirkung.
  if ((category === 'gesetz' || category === 'abstimmung') && BROAD_LEGAL_IMPACT_RE.test(text)) weight += 6;
  return weight;
}

export function relevanceScore(entry = {}) {
  const text = `${entry.title || ''} ${entryText(entry)}`;
  const category = effectiveCategory(entry);
  const nonPolitical = isClearlyNonPoliticalEntry(entry);
  let score = (CATEGORY_BASE[category] ?? 40) + impactScore(entry) + politicalWeight(entry, text, category);
  // Ausdr++ckliche Signale f++r Entscheidungen vor blo+�en Meldungen. "Abstimmung"
  // z+�hlt nur bei tats+�chlicher Entscheidung mit politischem Kontext, nicht in
  // Antr+�gen, Wettbewerben oder Leserwahlen. Kleine Anfragen bleiben bewusst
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
  // Klar unpolitische Themen d++rfen trotz gespeicherter Kategorie nicht wie
  // politische Entscheidungen ranken.
  if (nonPolitical) return Math.min(score, 10);
  return score;
}


// Priority order for sorting: higher number = higher priority
// Priority order: Beschl++sse, Abstimmungen, Gesetze, Regierungsentscheidungen, Gerichtsentscheidungen, Debatten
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

// Pr++ft ob eine Kurzfassung valide ist (mind. 2 S+�tze, keine reinen Meta-Formulierungen, kein Doppelpunkt-Ende)
function isValidBriefSummary(text) {
  const s = String(text || '').trim();
  if (!s) return { ok: false, reason: 'Leer' };
  if (/:$/.test(s)) return { ok: false, reason: 'Endet mit Doppelpunkt' };
  const sentenceCount = (s.match(/[.!?](\s|$)/g) || []).length;
  if (sentenceCount < 2) return { ok: false, reason: 'Zu wenige S+�tze' };
  const metaOnly = /^(es wird (berichtet|gemeldet)|der sprecher teilte mit|nach Angaben von)/i.test(s);
  const hasFact = /\b\d[\d.,%]*\b|(bundestag|bundesrat|bundesregierung|kanzler|minister|pr+�sident)/i.test(s);
  if (metaOnly && !hasFact) return { ok: false, reason: 'Keine Tatsache' };
  return { ok: true, reason: '' };
}

// Erkennt Liveblog/Ticker-Eintr+�ge anhand von Titel und Beschreibung
function isLiveblogEntry(entry = {}) {
  const t = String(entry.title || '').toLowerCase();
  const d = String(entry.description || '').toLowerCase();
  if (/liveblog|liveticker|im liveblog|im ticker/.test(t)) return true;
  if (/minute f++r minute|laufender bericht/.test(d)) return true;
  return false;
}

// Eigene Kurzfassung via Workers AI binding (env.AI). Ohne KI wird nur der Titel ++bernommen.
export async function summarizeWithWorkersAi(aiBinding, sourceText, title) {
  const input = `Titel: ${title}\nQuelltext: ${sourceText}`;
  const result = await aiBinding.run(AI_MODEL, {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input }
    ],
    temperature: 0.1,
    max_tokens: BRIEF_SUMMARY_MAX_TOKENS,
    ...AI_REQUEST_OPTIONS,
  });
  return clampToSentences(stripBiasPhrases(extractAiText(result)), BRIEF_SUMMARY_MAX_SENTENCES, BRIEF_SUMMARY_MAX_CHARS);
}

export async function summarizeItem(item, feed, env = {}) {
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

  // Datumspr+�fixe wie "18.12.2026 | " geh+�ren nicht in den Anzeigetitel; das
  // Datum steht separat am Eintrag. F++r die Quellbindung bleibt der ++brige
  // Titel zusammen mit der Quellenbeschreibung ma+�geblich.
  const title = normalizeForMatch(cleanEntryTitle(item.title || ''));
  const sourceText = normalizeForMatch(`${title}. ${item.description || ''}`);
  if (!title) return { ok: false, reason: 'Titel fehlt' };

  let summary = '';
  let mode = 'title-only';
  let aiDraft = false;
  let aiRejectReason = '';

  if (env?.AI && typeof env.AI.run === 'function') {
    try {
      const aiText = clampToSentences(
        stripBiasPhrases(await summarizeWithWorkersAi(env.AI, sourceText, title)),
        BRIEF_SUMMARY_MAX_SENTENCES,
        BRIEF_SUMMARY_MAX_CHARS
      );
      const grounded = summaryIsGrounded(aiText, sourceText);
      const valid = isValidBriefSummary(aiText);
      if (!aiText) aiRejectReason = 'Leere KI-Zusammenfassung';
      else if (!grounded.ok) aiRejectReason = grounded.reason;
      else if (hasCopiedSpan(aiText, sourceText)) aiRejectReason = 'KI-Zusammenfassung ++bernimmt Quelltext w+�rtlich';
      else if (!valid.ok) {
        aiRejectReason = valid.reason;
        console.warn(`[brief] KI-Kurzfassung verworfen (${title}): ${valid.reason}`);
      }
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
    // Ohne (g++ltige) KI: kurzen Auszug aus der Quellenbeschreibung ++bernehmen,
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
    category: classifyCategory(title, item.description || ''),
  };
  entry.category = effectiveCategory(entry);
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
      if (!parsed.length) throw new Error(`Feed ${feed.url} enth+�lt keine RSS-Eintr+�ge`);
      // Nur Meldungen mit klarem Politikbezug weiterreichen (Kultur, Sport,
      // Lifestyle, Buntes und Jubil+�en fallen bei tagesschau heraus).
      const political = parsed.filter((item) => isPoliticalItem(item, feed));
      // Meldungen, die erst in der Zukunft (deutsche Ortszeit) datiert sind,
      // sind Vorschau-/Fehlzeiten-Eintr+�ge der Quellen und noch nicht Teil des Briefs.
      const items = filterFutureItems(political, today);
      if (items.length !== political.length) {
        console.warn(`[brief] Feed ${feed.url}: ${political.length - items.length} Meldung(en) mit Datum nach ${today} ++bersprungen`);
      }
      return { feed, items };
    } catch (err) {
      lastError = err;
      // Netzwerkfehler, Timeouts und 5xx/429 sind vor++bergehend und werden
      // erneut versucht; endg++ltige 4xx (z. B. umgezogene Feed-URL) nicht.
      const retryable = err?.retryable !== false;
      if (attempt >= FEED_RETRIES || !retryable) break;
      if (attempt === 0) console.warn(`[brief] Feed ${feed.url}: ${err?.message || err} :  neuer Versuch`);
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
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
  isValidBriefSummary,
  isLiveblogEntry,
  hasCopiedSpan,
  hasExcessiveCopiedSpan,
};


