#!/usr/bin/env node
/**
 * Builds day-based brief storage:
 * - data/brief/YYYY-MM-DD.json (per day)
 * - data/brief/index.json
 * - src/data/brief.json (compat flattened list for existing scripts)
 *
 * Rule: last 90 days full; older days condensed to top message + source link.
 * Top message rule: war, armed conflict and foreign policy, plus broad-impact
 * laws first; then votes/resolutions, government decisions and debates; small
 * queries and routine items last. Feed order does not decide the ranking.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { rankEntries, topEntries, berlinToday, dedupeEntries, effectiveCategory, isSelectableEntry, cleanEntryTitle, canonicalUrl, normalizeTitle } from '../src/lib/brief-core.mjs';

const ROOT = process.cwd();
const SRC_FLAT = path.join(ROOT, 'src/data/brief.json');
const DATA_FLAT = path.join(ROOT, 'data/brief.json');
const DAY_DIR = path.join(ROOT, 'data/brief');
const INDEX_PATH = path.join(DAY_DIR, 'index.json');
const COMPAT_SRC = path.join(ROOT, 'src/data/brief.json');
const SUMMARY_PATH = path.join(DAY_DIR, 'daily-summaries.json');

function readJson(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }
let writeJsonSeq = 0;
// Atomar schreiben: erst eine vollständige Temp-Datei im selben Verzeichnis
// erzeugen, dann per rename ersetzen. Leser sehen so nie eine halb geschriebene
// JSON-Datei, selbst wenn der Lauf mitten im Schreiben abbricht.
export function writeJson(p, v) {
  const dir = path.dirname(p);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(p)}.${process.pid}.${Date.now()}.${writeJsonSeq++}.tmp`);
  try {
    fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n', 'utf8');
    fs.renameSync(tmp, p);
  } catch (e) {
    try { fs.rmSync(tmp, { force: true }); } catch { /* Temp-Datei aufräumen ist Best-Effort. */ }
    throw e;
  }
}
function isIsoDate(s){ return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

// Welche Tagesdateien dürfen beim Aufräumen nicht gelöscht werden? Aktiv sind
// alle Tage mit Einträgen plus der heutige Platzhalter. Tage mit einer
// vorhandenen Zusammenfassung bleiben ebenfalls erhalten, selbst wenn sie
// aktuell keine auswählbaren Items tragen (z. B. nach strengerer Filterung).
export function retainedDayDates({ activeDates = [], summaryDates = [], today = '' } = {}) {
  const retain = new Set();
  for (const d of activeDates) if (isIsoDate(d)) retain.add(d);
  if (isIsoDate(today)) retain.add(today);
  for (const d of summaryDates) if (isIsoDate(d)) retain.add(d);
  return retain;
}

// Bei verdichteten älteren Tagen enthält die Tagesdatei nur noch die
// Top-Meldung. meta.count und Index zählen weiterhin alle Meldungen des Tags.
// Ist aus dem vorherigen Index ein größerer echter Stand bekannt, bleibt er
// erhalten, statt nach dem Verdichten und erneutem Lauf auf 1 zu fallen.
export function resolveStoredCount({ condensed = false, itemCount = 0, previousCount = null } = {}) {
  const current = Number.isFinite(itemCount) ? itemCount : 0;
  if (!condensed) return current;
  const previous = Number(previousCount);
  return Number.isFinite(previous) && previous > current ? previous : current;
}

// Ein gültiger UTC-Zeitstempel (ISO 8601). Nur echte Werte übernehmen, damit
// keine kaputten oder erfundenen Zeiten in die Daten gelangen.
function validTimestamp(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

// Index des bereits gespeicherten Archivs: stabile Schlüssel sind zuerst die
// ID, dann die kanonische Quellen-URL und der normalisierte Titel. So bleibt
// der Erfassungszeitpunkt auch bei leicht abweichenden IDs erhalten.
export function buildArchiveLookup(archiveItems = []) {
  const byId = new Map();
  const byUrl = new Map();
  const byTitle = new Map();
  for (const item of archiveItems || []) {
    if (!item) continue;
    if (item.id && !byId.has(item.id)) byId.set(item.id, item);
    const url = canonicalUrl(item.sources?.[0]?.url || '');
    if (url && !byUrl.has(url)) byUrl.set(url, item);
    const title = normalizeTitle(item.title || '');
    if (title && !byTitle.has(title)) byTitle.set(title, item);
  }
  return { byId, byUrl, byTitle };
}

function findInArchive(item, lookup) {
  if (!item || !lookup) return null;
  if (item.id && lookup.byId.has(item.id)) return lookup.byId.get(item.id);
  const url = canonicalUrl(item.sources?.[0]?.url || '');
  if (url && lookup.byUrl.has(url)) return lookup.byUrl.get(url);
  const title = normalizeTitle(item.title || '');
  if (title && lookup.byTitle.has(title)) return lookup.byTitle.get(title);
  return null;
}

// Vergibt firstSeenAt für den aktuellen Merge-Bestand:
// - vorhandene gültige Zeitstempel bleiben unverändert,
// - Archiv-Einträge behalten ihren dort gespeicherten Zeitstempel,
// - völlig neue Einträge erhalten den Zeitpunkt dieses Laufs,
// - Archiv-Altbestand ohne Zeitstempel bleibt ohne Angabe (nichts erfinden).
export function applyFirstSeenAt(items, archiveItems, nowIso) {
  const lookup = buildArchiveLookup(archiveItems);
  const stamp = validTimestamp(nowIso) || new Date().toISOString();
  return (Array.isArray(items) ? items : []).map((item) => {
    if (!item) return item;
    const own = validTimestamp(item.firstSeenAt);
    if (own) return { ...item, firstSeenAt: own };
    const previous = findInArchive(item, lookup);
    const previousStamp = validTimestamp(previous?.firstSeenAt);
    if (previousStamp) return { ...item, firstSeenAt: previousStamp };
    if (previous) return { ...item };
    return { ...item, firstSeenAt: stamp };
  });
}

// Vorgänger-Zeit für den Index: Bei einem echten Aktualisierungslauf ist der
// bisherige updatedAt-Wert der Stand davor. Ohne neuen Lauf wird der bereits
// dokumentierte Vorgänger beibehalten, damit lokale/archivierende Läufe die
// Markierung nicht verschieben.
export function resolvePreviousUpdatedAt(prevUpdatedAt, prevPreviousUpdatedAt, isRefresh) {
  if (isRefresh) return validTimestamp(prevUpdatedAt);
  return validTimestamp(prevPreviousUpdatedAt);
}

// Echte Update-Zeitstempel des Index fortschreiben. Nur ein Aktualisierungslauf
// (BRIEF_UPDATED_NOW=1) fügt den neuen Stand hinzu; archivierende Läufe lassen
// den Verlauf unverändert. Ungültige Werte und Duplikate werden entfernt.
export function nextUpdateHistory(prevHistory = [], updatedAt = null, isRefresh = false, { limit = 24 } = {}) {
  const list = (Array.isArray(prevHistory) ? prevHistory : [])
    .map((value) => validTimestamp(value))
    .filter(Boolean);
  const stamp = validTimestamp(updatedAt);
  if (isRefresh && stamp) list.unshift(stamp);
  const max = Math.min(Math.max(Number(limit) || 24, 1), 60);
  return [...new Set(list)].sort((a, b) => b.localeCompare(a)).slice(0, max);
}

function condensedEntry(item){
  if(!item) return null;
  const firstSeenAt = validTimestamp(item.firstSeenAt);
  return {
    id: item.id,
    date: item.date,
    title: item.title,
    summary: item.summary || item.what || '',
    category: item.category || 'meldung',
    status: item.status || '',
    sources: Array.isArray(item.sources) ? item.sources.filter(s=>s&&s.url).slice(0,1).map(s=>({label:s.label,url:s.url,date:s.date})) : [],
    ...(firstSeenAt ? { firstSeenAt } : {}),
    condensed: true
  };
}

export function loadFlat(){
  // prefer src/data/brief.json as source of truth currently
  const p = fs.existsSync(SRC_FLAT) ? SRC_FLAT : DATA_FLAT;
  const raw = readJson(p);
  const items = Array.isArray(raw) ? raw : (raw.items || []);
  // Kategorien anhand des aktuellen Textes vereinheitlichen; Routinemeldungen
  // und klar unpolitische Einträge gehören nicht in Tagesablage oder Brief.
  return items
    .filter(x => x && isIsoDate(x.date))
    .map(x => ({ ...x, category: effectiveCategory(x) }))
    .filter(x => isSelectableEntry(x));
}

// Vorhandene Tagesdateien als Archivbasis laden (z. B. wenn das flache
// Datenbestand die Einträge nicht mehr trägt).
export function loadExistingDayFiles(dir = DAY_DIR){
  const items = [];
  const summaries = {};
  if(!fs.existsSync(dir)) return { items, summaries };
  for(const name of fs.readdirSync(dir)){
    const fileDate = name.replace(/\.json$/, '');
    if(!isIsoDate(fileDate)) continue;
    try {
      const day = readJson(path.join(dir,name));
      // Das Dateidatum ist die verlässliche Klammer. meta.date kann in
      // älteren oder handerzeugten Dateien fehlen oder abweichen.
      const date = isIsoDate(day?.meta?.date) ? day.meta.date : fileDate;
      if(Array.isArray(day.items)) {
        for(const item of day.items) {
          if(!item || !isIsoDate(item.date)) continue;
          items.push({ ...item, title: cleanEntryTitle(item.title || '') });
        }
      }
      if(day.summary && typeof day.summary === 'object') summaries[date] = day.summary;
    } catch (e) {
      console.warn(`[brief-storage] Tagesdatei ${name} nicht lesbar:`, e?.message || e);
    }
  }
  return { items, summaries };
}

// KI-Tageszusammenfassungen (erzeugt von fetch-brief.mjs); ältere Tage bleiben erhalten.
function loadDailySummaries(){
  if(!fs.existsSync(SUMMARY_PATH)) return {};
  try {
    const raw = readJson(SUMMARY_PATH);
    return raw && typeof raw.days === 'object' ? raw.days : {};
  } catch (e) {
    console.warn('[brief-storage] daily-summaries.json nicht lesbar:', e?.message || e);
    return {};
  }
}

function todayIsoDate(){
  const env = String(process.env.BRIEF_TODAY || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(env)) return env;
  return berlinToday();
}

async function main(){
  const today = todayIsoDate();
  // Vorsorglich: Einträge nach dem heutigen Tag (deutsche Ortszeit) gehören
  // noch nicht in die Tagesablage/das Frontend.
  const rawItems = loadFlat();
  const archive = loadExistingDayFiles();
  const archiveItems = archive.items.filter((it) => isSelectableEntry(it));
  // Vorhandene Tagesdateien als Archivbasis: Einträge, die das flache
  // Datenbestand nicht mehr enthält, bleiben erhalten.
  const mergedRaw = dedupeEntries([...rawItems, ...archiveItems]);
  for (const it of mergedRaw) {
    if (!it) continue;
    if (it.title) it.title = cleanEntryTitle(it.title);
    if (it.summary) it.summary = cleanEntryTitle(it.summary);
    if (it.what) it.what = cleanEntryTitle(it.what);
  }
  const datedItems = mergedRaw.filter((it) => it && isIsoDate(it.date) && it.date <= today);
  if (datedItems.length !== mergedRaw.length) {
    console.warn(`[brief-storage] ${mergedRaw.length - datedItems.length} Eintrag/Einträge mit Datum nach ${today} übersprungen`);
  }
  // Erfassungszeitpunkte aus dem Archiv übernehmen oder für neue Einträge
  // setzen. Die Tagesdateien bleiben dadurch die verlässliche Quelle für
  // "neu seit dem letzten Update". Für Lauf-Stempel und firstSeenAt denselben
  // Zeitpunkt verwenden, damit neue Einträge nie nach dem updatedAt desselben
  // Laufs liegen und bei einem Folgelauf nicht erneut als "neu" gelten.
  const runIso = new Date().toISOString();
  const items = applyFirstSeenAt(datedItems, archive.items, runIso);
  let summaries = loadDailySummaries();
  for (const [date, summary] of Object.entries(archive.summaries)) {
    if (!summaries[date]) summaries[date] = summary;
  }
  const byDate = new Map();
  for(const it of items){
    if(!byDate.has(it.date)) byDate.set(it.date, []);
    byDate.get(it.date).push(it);
  }
  // Immer den aktuellen Kalendertag als Brief-Tag führen, auch wenn es an
  // diesem Tag keine neuen Meldungen gab. So zeigt die Seite das heutige Datum
  // statt beim letzten Meldungstag stehenzubleiben.
  if (today && !byDate.has(today)) byDate.set(today, []);

  const dates = Array.from(byDate.keys()).sort((a,b)=>b.localeCompare(a));
  const latest = dates[0];
  const latestTime = latest ? new Date(latest+'T00:00:00Z').getTime() : Date.now();
  const cutoff = latestTime - (90 * 24 * 60 * 60 * 1000);

  const prev = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8')) : null;
  const nowIso = runIso;
  const prevMeta = prev?.meta || {};
  const prevUpdated = validTimestamp(prevMeta.updatedAt);
  const prevCount = new Map(
    (Array.isArray(prev?.days) ? prev.days : [])
      .filter((d) => isIsoDate(d?.date) && Number.isFinite(d?.count))
      .map((d) => [d.date, d.count])
  );
  const isRefresh = process.env.BRIEF_UPDATED_NOW === '1';
  // Preserve real last-update timestamp unless explicitly refreshed (fetch job) or missing.
  const updatedAt = isRefresh ? nowIso : (prevUpdated || (latest ? (latest + 'T18:00:00Z') : nowIso));
  // Vergleichsstand für die "Neu seit letztem Update"-Markierung.
  const previousUpdatedAt = resolvePreviousUpdatedAt(prevMeta.updatedAt, prevMeta.previousUpdatedAt, isRefresh);
  // Verlauf der echten Update-Zeitpunkte für die Anzeige "Letzte Updates".
  const updateHistory = nextUpdateHistory(prevMeta.updateHistory, updatedAt, isRefresh);
  const index = { meta: { generatedAt: nowIso.slice(0,10), updatedAt, previousUpdatedAt, updateHistory, latest: latest || null, days: dates.length, rule: 'Top-Meldung und Auswahl über die gemeinsame Relevanzfunktion (brief-core): Krieg, bewaffnete Konflikte und Außenpolitik sowie Gesetze mit breiter Wirkung stehen zuerst, danach Beschlüsse, Regierungsentscheidungen und Debatten, Kleine Anfragen und Routinemeldungen zuletzt; die Feed-Reihenfolge zählt nicht. Letzte 90 Tage vollständig, ältere Tage verdichtet (Top + Quelle).' }, days: [] };
  const compat = [];

  fs.mkdirSync(DAY_DIR, {recursive:true});

  // Alte Tagesdateien nur entfernen, wenn sie weder aktiv sind noch eine
  // Zusammenfassung tragen. Summary-only-Tage bleiben als Archiv erhalten.
  const retainDates = retainedDayDates({ activeDates: dates, summaryDates: Object.keys(summaries), today });
  const keep = new Set([...retainDates].map((d) => d + '.json'));
  for(const name of fs.readdirSync(DAY_DIR)){
    if(/^\d{4}-\d{2}-\d{2}\.json$/.test(name) && !keep.has(name)) fs.unlinkSync(path.join(DAY_DIR,name));
  }

  for(const date of dates){
    const dayItems = rankEntries(byDate.get(date));
    const top = topEntries(dayItems, 1)[0] || null;
    const dayTime = new Date(date+'T00:00:00Z').getTime();
    const full = dayTime >= cutoff;
    const storedItems = full ? dayItems : (top ? [condensedEntry(top)] : []);
    const count = resolveStoredCount({ condensed: !full, itemCount: dayItems.length, previousCount: prevCount.get(date) });
    const summary = summaries[date] || null;
    const dayObj = {
      meta: { date, count, condensed: !full },
      summary,
      top: top ? { id: top.id, title: top.title, category: top.category || 'meldung', what: top.what || top.summary || '', source: top.sources?.[0] ? {label: top.sources[0].label, url: top.sources[0].url, date: top.sources[0].date} : null } : null,
      items: storedItems
    };
    writeJson(path.join(DAY_DIR, `${date}.json`), dayObj);
    // Der Index trägt nur noch Metadaten, Top-Meldung und Verdichtungsstatus.
    // Vollständige Tageszusammenfassungen bleiben in den Tagesdateien
    // (und in daily-summaries.json) erhalten.
    index.days.push({ date, count, condensed: !full, top: dayObj.top });
    compat.push(...storedItems);
  }

  writeJson(INDEX_PATH, index);
  // compat flattened (for existing scripts) - keep all days but older condensed
  writeJson(COMPAT_SRC, compat);
  // legacy flat copy
  writeJson(path.join(ROOT,'data','brief.json'), compat);

  // Sync src/data/ -> data/ for all shared data files (Fehler brechen den Lauf ab)
  const syncDataImport = await import('./sync-data.mjs');
  if (syncDataImport.syncData) {
    await syncDataImport.syncData();
    console.log('[brief-storage] Synced src/data/ -> data/');
  }

  console.log(`[brief-storage] days=${dates.length} latest=${latest} compatItems=${compat.length}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => {
    console.error('[brief-storage] Fehler:', e?.message || e);
    process.exit(1);
  });
}
