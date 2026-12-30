// Anzeige-Logik für die Brief-Seite: Gruppierung, Relevanzauswahl und Tagesüberblick.
// Reine Lese-Helfer für vorhandene Brief-Einträge. Sie erfassen nichts und ändern keine Daten.
import {
  relevanceScore,
  rankEntries,
  isPoliticalEntry,
  isAppointmentEntry,
  isRoutineEntry,
  isSelectableEntry,
  normalizeTitle,
} from './brief-core.mjs';

// Relevanz, Rangfolge und Routinefilter kommen aus brief-core.mjs, damit
// Startseite, Brief und Archiv dieselbe Logik nutzen.
export { relevanceScore, rankEntries, isAppointmentEntry, isRoutineEntry, isSelectableEntry };

export const BRIEF_GROUPS = [
  { id: 'bundestag', label: 'Bundestag' },
  { id: 'regierung', label: 'Regierung' },
  { id: 'bundesrat', label: 'Bundesrat' },
  { id: 'weitere', label: 'Weitere' },
];

export const BRIEF_MIN_ENTRIES = 8;
export const BRIEF_MAX_ENTRIES = 15;
const BRIEF_GROUP_CAPS = { bundestag: 6, regierung: 5, bundesrat: 4, weitere: 6 };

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

// Zuordnung über die Quelle (Institutions-Tags oder feed.institution), nicht
// über Parteien oder politische Linie.
export function institutionGroup(entry = {}) {
  const tags = (entry.tags || []).map((t) => String(t).toLowerCase());
  if (tags.includes('bundestag')) return 'bundestag';
  if (tags.includes('bundesregierung')) return 'regierung';
  if (tags.includes('bundesrat')) return 'bundesrat';
  const institution = String(entry.feed?.institution || '').toLowerCase();
  if (institution === 'bundestag') return 'bundestag';
  if (institution === 'bundesregierung') return 'regierung';
  if (institution === 'bundesrat') return 'bundesrat';
  return 'weitere';
}

// Politikfilter aus brief-core.mjs: für Quellen außerhalb von Bundestag/Regierung nötig.
export function isRelevantEntry(entry = {}) {
  if (institutionGroup(entry) !== 'weitere') return true;
  return isPoliticalEntry(entry);
}

// 8 bis 15 Meldungen: Routine/Termine raus, nach Relevanz, global bis zum
// Höchstbegrenzung max, aber mit je Gruppe gedeckelten Caps.
export function selectBriefEntries(items, { caps = BRIEF_GROUP_CAPS, max = BRIEF_MAX_ENTRIES } = {}) {
  const candidates = (items || []).filter((e) => e && isSelectableEntry(e) && isRelevantEntry(e));
  const ranked = rankEntries(candidates);
  const picked = [];
  const counts = new Map(BRIEF_GROUPS.map((g) => [g.id, 0]));
  for (const e of ranked) {
    if (picked.length >= max) break;
    const g = institutionGroup(e);
    if ((counts.get(g) || 0) >= (caps[g] ?? max)) continue;
    picked.push(e);
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  return picked;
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
// die drei wichtigsten Titel als Liste, niemals aneinandergeklebte Textreste.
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
    : rankEntries(all.filter((e) => e && isSelectableEntry(e) && isRelevantEntry(e)));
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
    if (titleLower && normalizeTitle(text) === normalizeTitle(title)) continue;
    if (titleLower && text.toLowerCase().startsWith(titleLower)) {
      text = text.slice(title.length).replace(/^[\s.!?:\u2013\u2014-]+/, '').trim();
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

// Zeitpunkt, ab dem eine Meldung erstmals im Brief-Archiv lag (UTC-ISO).
// Fehlt das Feld (Altbestand vor der Einführung), wird nichts erfunden.
export function briefFirstSeenDate(entry = {}) {
  const raw = String(entry?.firstSeenAt || '').trim();
  if (!raw) return null;
  const time = Date.parse(raw);
  return Number.isFinite(time) ? new Date(time) : null;
}

// "Neu seit dem letzten Update": Der Erfassungszeitpunkt der Meldung muss
// nach dem vorherigen Index-Stand liegen. Ohne belastbaren Vergleich oder
// ohne eigenen Zeitstempel immer false, damit keine Altmeldung als neu gilt.
export function isBriefItemNew(entry = {}, previousUpdatedAt = null) {
  const firstSeen = briefFirstSeenDate(entry);
  const since = Date.parse(String(previousUpdatedAt || ''));
  if (!firstSeen || !Number.isFinite(since)) return false;
  return firstSeen.getTime() > since;
}

// Anzahl der als neu geltenden Meldungen einer Auswahl.
export function countBriefNew(entries = [], previousUpdatedAt = null) {
  return (Array.isArray(entries) ? entries : []).filter((entry) => isBriefItemNew(entry, previousUpdatedAt)).length;
}

const BERLIN_DATE_TIME_PARTS = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function berlinDateTimeParts(iso) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return null;
  const parts = BERLIN_DATE_TIME_PARTS.formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  const day = get('day');
  const month = get('month');
  const year = get('year');
  const hour = get('hour');
  const minute = get('minute');
  if (!day || !month || !year || !hour || !minute) return null;
  return { day, month, year, hour, minute };
}

// Uhrzeit in deutscher Ortszeit, z. B. "18:02 Uhr". Leer bei ungültigem Wert.
export function formatBriefTimeBerlin(iso) {
  const p = berlinDateTimeParts(iso);
  return p ? `${p.hour}:${p.minute} Uhr` : '';
}

// Datum und Uhrzeit in deutscher Ortszeit, z. B. "30.12.2026, 18:02 Uhr".
export function formatBriefDateTimeBerlin(iso) {
  const p = berlinDateTimeParts(iso);
  return p ? `${p.day}.${p.month}.${p.year}, ${p.hour}:${p.minute} Uhr` : '';
}
