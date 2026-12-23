// Anzeige-Logik für die Brief-Seite: Gruppierung, Relevanzauswahl und Tagesüberblick.
// Reine Lese-Helfer für vorhandene Brief-Einträge – sie erfassen nichts und ändern keine Daten.

export const BRIEF_GROUPS = [
  { id: 'bundestag', label: 'Bundestag' },
  { id: 'regierung', label: 'Regierung' },
  { id: 'weitere', label: 'Weitere' },
];

export const BRIEF_MIN_ENTRIES = 8;
export const BRIEF_MAX_ENTRIES = 15;
const BRIEF_GROUP_CAPS = { bundestag: 6, regierung: 5, weitere: 6 };

const CATEGORY_SCORE = { abstimmung: 95, gesetz: 75, regierung: 60, debatte: 50, 'kleine-anfrage': 30, meldung: 20, termine: 10 };

export function relevanceScore(entry = {}) {
  const text = `${entry.title || ''} ${entry.summary || ''}`;
  let score = CATEGORY_SCORE[entry.category] ?? 20;
  if (/\babstimm|\bnamentlich|\bangenommen\b|\babgelehnt\b/i.test(text)) score = Math.max(score, 100);
  else if (/\bbeschluss|\bbeschlossen\b/i.test(text)) score = Math.max(score, 90);
  else if (/\bgesetz|\bgesetzentwurf|\bverabschiedet/i.test(text)) score = Math.max(score, 80);
  return score;
}

export function rankEntries(entries) {
  return (entries || []).slice().sort((a, b) =>
    relevanceScore(b) - relevanceScore(a) ||
    String(b.date || '').localeCompare(String(a.date || '')) ||
    String(a.title || '').localeCompare(String(b.title || ''), 'de')
  );
}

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
    .replace(/\b(z\.\s*B|u\.\s*a|Nr|Dr|Prof|Abs|Art|bzw|ca|vgl)\./gi, '$1<dot>');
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

// Politische Stichwörter: für Quellen außerhalb von Bundestag/Regierung nötig.
const POLITICAL_TERMS = /(bundestag|bundesrat|bundesregierung|regierung|kanzler|minister|gesetz|abstimm|beschluss|beschlossen|verabschiedet|fraktion|partei|afd|cdu|csu|spd|grün|linke|fdp|bsw|wahl|koalition|opposition|haushalt|asyl|migration|abschieb|verteidigung|bundeswehr|krieg|ukraine|kiew|russland|raket|angriff|iran|israel|trump|kongress|\beu\b|europa|nato|serbien|türkei|justiz|gericht|polizei|zoll|steuer|rente|pflege|gesundheit|kranken|grippe|corona|bildung|schule|energie|klima|wirtschaft|sozial|miete|wohn|immobil|verkehr|digital|datenschutz|medien|extremismus|verfassung)/i;
const NON_POLITICAL_TERMS = /(film|kino|western|schauspieler|regisseur|musik|album|konzert|festival|lotterie|el gordo|marktbericht|\bdax\b|aktie|börse|wetter|sport|bundesliga|fußball|tennis|weihnacht|haarschnitt|barber|drohne|reise|tourismus|küche|rezept|mode|promi)/i;

export function isRelevantEntry(entry = {}) {
  if (institutionGroup(entry) !== 'weitere') return true;
  const text = `${entry.title || ''} ${entry.summary || ''}`;
  const political = POLITICAL_TERMS.test(text);
  if (!political && NON_POLITICAL_TERMS.test(text)) return false;
  return political;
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

const MONTHS_DE = { januar: 1, februar: 2, 'märz': 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };

// Veranstaltungsdatum aus einem Termin-Titel ("... am Mittwoch, dem 13. Januar 2027 ...").
export function parseEventDate(title) {
  const m = String(title || '').match(/(\d{1,2})\.\s*(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*(\d{4})/i);
  if (!m) return null;
  const month = MONTHS_DE[m[2].toLowerCase()];
  if (!month) return null;
  return `${m[3]}-${String(month).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
}

function stripDatePrefix(title) {
  return String(title || '').replace(/^\s*\d{1,2}\.\d{1,2}\.\d{4}\s*[|–-]\s*/, '').trim();
}

// Erste Aussage eines Eintrags, die nicht nur den Titel wiederholt.
function leadSentence(entry = {}) {
  const title = String(entry.title || '').replace(/\s+/g, ' ').trim();
  const text = String(entry.summary || entry.what || '').replace(/\s+/g, ' ').trim();
  const normTitle = normalizeTitle(title);
  const extra = splitSentences(text).find((s) => normalizeTitle(s) !== normTitle);
  return (extra || title).trim();
}

// "Das Wichtigste": höchstens max Sätze, ausschließlich aus den Meldungen des Tages.
export function composeBriefSummary(items, { daySummary = null, date = null, max = 5 } = {}) {
  const all = items || [];
  const sentences = [];
  const push = (s) => {
    let t = String(s || '').replace(/\s+/g, ' ').trim();
    if (!t) return;
    if (!/[.!?:…]$/.test(t)) t += '.';
    const key = normalizeTitle(t);
    if (sentences.some((x) => normalizeTitle(x) === key)) return;
    sentences.push(t);
  };

  if (daySummary?.ai && Array.isArray(daySummary.sentences)) {
    for (const s of daySummary.sentences) push(s);
  }
  const aiCount = sentences.length;

  const upcoming = [];
  const votes = [];
  for (const e of all) {
    if (date && isAppointmentEntry(e) && parseEventDate(e.title) === date) upcoming.push(stripDatePrefix(e.title));
    if (e.category === 'abstimmung') votes.push(String(e.title || '').replace(/\s+/g, ' ').trim());
  }

  const reserved = (upcoming.length ? 1 : 0) + (votes.length ? 1 : 0);
  const mainSlots = Math.max(0, max - reserved - aiCount);
  const main = rankEntries(all.filter((e) => !isRoutineEntry(e) && isRelevantEntry(e)));
  for (const e of main) {
    if (sentences.length >= aiCount + mainSlots) break;
    push(leadSentence(e));
  }

  if (upcoming.length) push(`Heute ansteht: ${upcoming.slice(0, 3).join('; ')}.`);
  const openVotes = votes.filter((t) => !sentences.some((s) => normalizeTitle(s).includes(normalizeTitle(t))));
  if (openVotes.length) {
    const past = openVotes.some((t) => /beschlossen|beschließt|verabschiedet|abgelehnt|angenommen/i.test(t));
    push(`${past ? 'Beschlossen' : 'Zur Abstimmung'}: ${openVotes.slice(0, 3).join('; ')}.`);
  }

  return sentences.slice(0, max);
}

export function sourceHost(url) {
  try {
    return new URL(String(url)).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
