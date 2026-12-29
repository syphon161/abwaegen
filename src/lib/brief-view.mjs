// Anzeige-Logik für die Brief-Seite: Gruppierung, Relevanzauswahl und Tagesüberblick.
// Reine Lese-Helfer für vorhandene Brief-Einträge – sie erfassen nichts und ändern keine Daten.
import { relevanceScore, rankEntries, isPoliticalEntry } from './brief-core.mjs';

// Relevanz und Rangfolge kommen aus brief-core.mjs, damit Startseite und Brief
// dieselbe Funktion nutzen.
export { relevanceScore, rankEntries };

export const BRIEF_GROUPS = [
  { id: 'bundestag', label: 'Bundestag' },
  { id: 'regierung', label: 'Regierung' },
  { id: 'weitere', label: 'Weitere' },
];

export const BRIEF_MIN_ENTRIES = 8;
export const BRIEF_MAX_ENTRIES = 15;
const BRIEF_GROUP_CAPS = { bundestag: 6, regierung: 5, weitere: 6 };

function normalizeTitle(title) {
  return String(title || '')
    .replace(/^\s*\d{1,2}\.\d{1,2}\.\d{4}\s*[|–-]\s*/, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(text) {
  const safe = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b(\d{1,2})\./g, '$1<dot>')
    .replace(/\b(i)\.\s*(d)\.\s*(r)\./gi, '$1<dot> $2<dot> $3<dot>')
    .replace(/\b(z|u|d|v|s)\.\s*([a-z])\./gi, '$1<dot> $2<dot>')
    .replace(/\b(Nr|Dr|Prof|Abs|Art|bzw|ca|vgl|Mio|Mrd|Tsd|ggf|inkl|max|min|evtl|geb|gest|sog|bspw)\./gi, '$1<dot>');
  return safe
    .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9"\(])/)
    .map((s) => s.replace(/<dot>/g, '.').trim())
    .filter(Boolean);
}

// Zuordnung nur über die Quelle, nicht über Parteien oder politische Linie.
export function institutionGroup(entry = {}) {
  const tags = (entry.tags || []).map((t) => String(t).toLowerCase());
  if (tags.includes('bundestag')) return 'bundestag';
  if (tags.includes('bundesregierung')) return 'regierung';
  return 'weitere';
}

const APPOINTMENT_TITLE_PATTERNS = [
  /\b(am|vom|für den)\s+(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)\b/i,
  /\b\d{1,2}\.\s*\d{1,2}\.\s*\d{4}\b/,
  /\bsitzung(en)?\b/i,
  /\banhörung\b/i,
  /\btagesordnung\b/i,
  /\bsitzungswoche\b/i,
  /\btermin(e|hinweis)?\b/i,
  /\bbildtermine?\b/i,
];

export function isAppointmentEntry(entry = {}) {
  if ((entry.category || '') === 'termine') return true;
  const title = String(entry.title || '');
  return APPOINTMENT_TITLE_PATTERNS.some((re) => re.test(title));
}

// Routinemeldungen (Markt, Wetter, Programmhinweise ...) gehören nicht in die Tagesliste.
const ROUTINE_TITLE_PATTERNS = [
  /medienöffentliche? termine?/i,
  /bildtermine?/i,
  /terminhinweis/i,
  /presstermin/i,
  /öffentliche anhörung/i,
  /sitzungswoche/i,
  /tagesordnungen?/i,
  /wochenzeitung/i,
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

export function isRoutineEntry(entry = {}) {
  if (isAppointmentEntry(entry)) return true;
  const text = `${entry.title || ''} ${entry.summary || ''}`;
  return ROUTINE_TITLE_PATTERNS.some((re) => re.test(text));
}

// Politikfilter aus brief-core.mjs: für Quellen außerhalb von Bundestag/Regierung nötig.
export function isRelevantEntry(entry = {}) {
  if (institutionGroup(entry) !== 'weitere') return true;
  return isPoliticalEntry(entry);
}

// 8–15 Meldungen: Routine/Termine raus, nach Relevanz, je Gruppe gedeckelt.
export function selectBriefEntries(items, { caps = BRIEF_GROUP_CAPS, max = BRIEF_MAX_ENTRIES } = {}) {
  const candidates = (items || []).filter((e) => e && e.title && !isRoutineEntry(e) && isRelevantEntry(e));
  const byGroup = new Map(BRIEF_GROUPS.map((g) => [g.id, []]));
  for (const e of rankEntries(candidates)) byGroup.get(institutionGroup(e)).push(e);
  const picked = [];
  for (const g of BRIEF_GROUPS) picked.push(...byGroup.get(g.id).slice(0, caps[g.id] ?? max));
  return rankEntries(picked).slice(0, max);
}

// Globale Top-Meldung oben anzeigen: unabhängig von der Quellgruppe zuerst,
// der Rest bleibt ohne Dopplung für die Gruppenliste.
export function splitBriefLead(entries) {
  const list = Array.isArray(entries) ? entries : [];
  return { lead: list[0] || null, rest: list.slice(1) };
}

const MONTHS_DE = { januar: 1, februar: 2, 'märz': 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };

// Veranstaltungsdatum aus einem Termin-Titel ("... am Mittwoch, dem 13. Januar 2027 ...").
export function parseEventDate(title) {
  const m = String(title || '').match(/(\d{1,2})\.\s*(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*(\d{4})/i);
  if (!m) return null;
  const month = MONTHS_DE[m[2].toLowerCase()];
  if (!month) return null;
  return `${m[3]}-${String(month).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
}

// "Das Wichtigste": Mit KI höchstens fünf ganze Sätze. Ohne KI ausschließlich
// die drei wichtigsten Titel als Liste – niemals aneinandergeklebte Textreste.
export function composeBriefSummary(items, { daySummary = null, max = 5 } = {}) {
  const all = items || [];
  const limit = Math.min(Math.max(Number(max) || 5, 1), 5);

  if (daySummary?.ai) {
    const raw = Array.isArray(daySummary.sentences) && daySummary.sentences.length
      ? daySummary.sentences
      : splitSentences(daySummary.text || '');
    const sentences = [];
    const seen = new Set();
    for (const value of raw) {
      let sentence = String(value || '').replace(/\s+/g, ' ').trim();
      if (!sentence) continue;
      if (!/[.!?…]$/.test(sentence)) sentence += '.';
      const key = normalizeTitle(sentence);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      sentences.push(sentence);
      if (sentences.length >= limit) break;
    }
    return sentences;
  }

  const top = Array.isArray(daySummary?.top) && daySummary.top.length
    ? daySummary.top
    : rankEntries(all.filter((e) => e && !isRoutineEntry(e) && isRelevantEntry(e)));
  const titles = [];
  const seen = new Set();
  for (const item of top) {
    const title = String(item?.title || item || '').replace(/\s+/g, ' ').trim();
    if (!title) continue;
    const key = normalizeTitle(title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    titles.push(title);
    if (titles.length >= 3) break;
  }
  return titles;
}

export function sourceHost(url) {
  try {
    return new URL(String(url)).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function briefDetailPath(date, id) {
  const d = String(date || '').trim();
  const itemId = String(id || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !itemId) return '/brief/';
  return `/brief/${d}/${encodeURIComponent(itemId)}/`;
}

const BRIEF_CATEGORY_LABELS = {
  gesetz: 'Gesetz',
  abstimmung: 'Abstimmung',
  regierung: 'Regierung',
  debatte: 'Debatte',
  'kleine-anfrage': 'Anfragen',
  termine: 'Termin',
};

export function briefCategoryLabel(category) {
  return BRIEF_CATEGORY_LABELS[category] || 'Meldung';
}

// Vollständige Kurzfassung einer Meldung. Fehlt eine eigenständige Fassung
// (summary/what identisch mit dem Titel), wird kein Ersatztext erfunden,
// sondern ein leerer String zurückgegeben.
export function briefSummary(entry = {}) {
  const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
  const title = clean(entry.title);
  const titleLower = title.toLowerCase();
  for (const raw of [entry.what, entry.summary]) {
    let text = clean(raw);
    if (!text) continue;
    if (titleLower && text.toLowerCase() === titleLower) continue;
    if (titleLower && text.toLowerCase().startsWith(titleLower)) {
      text = text.slice(title.length).replace(/^[\s.!?:–—-]+/, '').trim();
      if (!text) continue;
    }
    return text;
  }
  return '';
}

// Teaser für Karten: nur ganze Sätze, nie mitten im Satz abgeschnitten.
export function briefTeaser(entry = {}, { maxSentences = 2 } = {}) {
  const summary = briefSummary(entry);
  if (!summary) return '';
  const sentences = splitSentences(summary);
  if (!sentences.length) return summary;
  const limit = Math.max(1, Number(maxSentences) || 2);
  return sentences.slice(0, limit).join(' ');
}
