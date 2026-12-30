#!/usr/bin/env node
/**
 * Builds day-based brief storage:
 * - data/brief/YYYY-MM-DD.json (per day)
 * - data/brief/index.json
 * - src/data/brief.json (compat flattened list for existing scripts)
 *
 * Rule: last 90 days full; older days condensed to top message + source link.
 * Top message rule: Abstimmung/Gesetz before Regierung before Debatte before Anfrage/Meldung,
 * within same priority: newest/original order (stable by date desc then as-is).
 */
import fs from 'fs';
import path from 'path';
import { rankEntries, topEntries, berlinToday, dedupeEntries, effectiveCategory, isSelectableEntry } from '../src/lib/brief-core.mjs';

const ROOT = process.cwd();
const SRC_FLAT = path.join(ROOT, 'src/data/brief.json');
const DATA_FLAT = path.join(ROOT, 'data/brief.json');
const DAY_DIR = path.join(ROOT, 'data/brief');
const INDEX_PATH = path.join(DAY_DIR, 'index.json');
const COMPAT_SRC = path.join(ROOT, 'src/data/brief.json');
const SUMMARY_PATH = path.join(DAY_DIR, 'daily-summaries.json');

function readJson(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }
function writeJson(p,v){ fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p, JSON.stringify(v,null,2) + '\n', 'utf8'); }
function isIsoDate(s){ return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

function condensedEntry(item){
  if(!item) return null;
  return {
    id: item.id,
    date: item.date,
    title: item.title,
    summary: item.summary || item.what || '',
    category: item.category || 'meldung',
    status: item.status || '',
    sources: Array.isArray(item.sources) ? item.sources.filter(s=>s&&s.url).slice(0,1).map(s=>({label:s.label,url:s.url,date:s.date})) : [],
    condensed: true
  };
}

function loadFlat(){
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
  const items = rawItems.filter((it) => it.date <= today);
  if (items.length !== rawItems.length) {
    console.warn(`[brief-storage] ${rawItems.length - items.length} Eintrag/Einträge mit Datum nach ${today} übersprungen`);
  }
  const summaries = loadDailySummaries();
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
  const nowIso = new Date().toISOString();
  const prevUpdated = prev?.meta?.updatedAt || null;
  // Preserve real last-update timestamp unless explicitly refreshed (fetch job) or missing.
  const updatedAt = (process.env.BRIEF_UPDATED_NOW === '1') ? nowIso : (prevUpdated || (latest ? (latest + 'T18:00:00Z') : nowIso));
  const index = { meta: { generatedAt: nowIso.slice(0,10), updatedAt, latest: latest || null, days: dates.length, rule: 'Top-Meldung über dieselbe Relevanzfunktion wie die Startseite (brief-core): Beschlüsse und Regierungsentscheidungen vor Kleinen Anfragen, breite Themen vor Einzelfällen. Letzte 90 Tage vollständig, ältere Tage verdichtet (Top + Quelle).' }, days: [] };
  const compat = [];

  fs.mkdirSync(DAY_DIR, {recursive:true});

  // remove old day files not in set
  const keep = new Set(dates.map(d=>d+'.json'));
  for(const name of fs.readdirSync(DAY_DIR)){
    if(/^\d{4}-\d{2}-\d{2}\.json$/.test(name) && !keep.has(name)) fs.unlinkSync(path.join(DAY_DIR,name));
  }

  for(const date of dates){
    const dayItems = rankEntries(byDate.get(date));
    const top = topEntries(dayItems, 1)[0] || null;
    const dayTime = new Date(date+'T00:00:00Z').getTime();
    const full = dayTime >= cutoff;
    const storedItems = full ? dayItems : (top ? [condensedEntry(top)] : []);
    const summary = summaries[date] || null;
    const dayObj = {
      meta: { date, count: dayItems.length, condensed: !full },
      summary,
      top: top ? { id: top.id, title: top.title, category: top.category || 'meldung', what: top.what || top.summary || '', source: top.sources?.[0] ? {label: top.sources[0].label, url: top.sources[0].url, date: top.sources[0].date} : null } : null,
      items: storedItems
    };
    writeJson(path.join(DAY_DIR, `${date}.json`), dayObj);
    index.days.push({ date, count: dayItems.length, condensed: !full, top: dayObj.top, summary });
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

main().catch((e) => {
  console.error('[brief-storage] Fehler:', e?.message || e);
  process.exit(1);
});
