#!/usr/bin/env node

// Vertragstest für das tagesbasierte Brief-Archiv (data/brief/).
//
// Das neue Ablageprinzip: Der Index (index.json) trägt nur noch Metadaten,
// Top-Meldung und Verdichtungsstatus. Die eigentlichen Zusammenfassungen
// liegen in den Tagesdateien (YYYY-MM-DD.json) und in daily-summaries.json.
// Dieser Test sichert die Invarianten gegen versehentliche Formatbrüche,
// halb geschriebene Dateien oder inkonsistente Zahlen ab, damit ein
// automatisierter Datenlauf die Seite nicht unbemerkt beschädigt.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DAY_DIR = path.join(ROOT, 'data', 'brief');

let failed = 0;
let checked = 0;

function ok(name, cond) {
  checked++;
  if (!cond) {
    console.error('FAIL:', name);
    failed++;
  } else {
    console.log('ok -', name);
  }
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

const isIsoDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

ok('data/brief Verzeichnis vorhanden', fs.existsSync(DAY_DIR) && fs.statSync(DAY_DIR).isDirectory());

const indexPath = path.join(DAY_DIR, 'index.json');
ok('index.json vorhanden', fs.existsSync(indexPath));

let index = null;
try {
  index = readJson(indexPath);
  ok('index.json ist gültiges JSON', true);
} catch (e) {
  ok(`index.json ist gültiges JSON (${e.message})`, false);
}

const indexDays = Array.isArray(index?.days) ? index.days : [];
ok('index.days ist ein Array', Array.isArray(index?.days));

const indexDates = new Set();
for (const d of indexDays) {
  ok(`Index-Eintrag hat gültiges Datum: ${JSON.stringify(d?.date)}`, isIsoDate(d?.date));
  if (isIsoDate(d?.date)) indexDates.add(d.date);
  ok(`Index ${d?.date}: count ist Zahl`, typeof d?.count === 'number' && Number.isFinite(d.count));
  ok(`Index ${d?.date}: condensed ist Boolean`, typeof d?.condensed === 'boolean');
  ok(`Index ${d?.date}: top-Feld vorhanden`, Object.prototype.hasOwnProperty.call(d || {}, 'top'));
  ok(`Index ${d?.date}: keine redundante summary`, !Object.prototype.hasOwnProperty.call(d || {}, 'summary'));
}

const fileNames = fs.existsSync(DAY_DIR)
  ? fs.readdirSync(DAY_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
  : [];
const fileDates = new Set(fileNames.map((f) => f.replace('.json', '')));

for (const date of indexDates) {
  ok(`Index-Tag ${date} besitzt eine Tagesdatei`, fileDates.has(date));
}
for (const date of fileDates) {
  ok(`Tagesdatei ${date}.json ist im Index geführt`, indexDates.has(date));
}

let totalItems = 0;
const idsByDate = new Map();
for (const fileName of fileNames.sort()) {
  const date = fileName.replace('.json', '');
  const filePath = path.join(DAY_DIR, fileName);
  let day = null;
  try {
    day = readJson(filePath);
    ok(`${fileName}: gültiges JSON`, true);
  } catch (e) {
    ok(`${fileName}: gültiges JSON (${e.message})`, false);
    continue;
  }

  ok(`${fileName}: meta.date entspricht dem Dateinamen`, day?.meta?.date === date);
  ok(`${fileName}: meta.count ist Zahl`, typeof day?.meta?.count === 'number');
  ok(`${fileName}: meta.condensed ist Boolean`, typeof day?.meta?.condensed === 'boolean');
  ok(`${fileName}: items ist Array`, Array.isArray(day?.items));

  const items = Array.isArray(day?.items) ? day.items : [];
  totalItems += items.length;
  const ids = new Set();

  for (const [i, item] of items.entries()) {
    ok(`${fileName}: item[${i}] ist Objekt`, item && typeof item === 'object');
    if (!item || typeof item !== 'object') continue;

    ok(`${fileName}: item[${i}] hat eine ID`, typeof item.id === 'string' && item.id.length > 0);
    if (item.id) {
      ok(`${fileName}: keine doppelte ID ${item.id}`, !ids.has(item.id));
      ids.add(item.id);
    }
    ok(`${fileName}: ${item.id || i} hat einen Titel`, typeof item.title === 'string' && item.title.trim().length > 0);
    ok(`${fileName}: ${item.id || i} hat ISO-Datum`, isIsoDate(item.date));
    if (isIsoDate(item.date)) {
      ok(`${fileName}: ${item.id || i} Datum ${item.date} passt zum Tag ${date}`, item.date === date);
    }
    const hasHttpSource = Array.isArray(item.sources)
      && item.sources.some((s) => s && /^https?:\/\//.test(String(s.url || '')));
    ok(`${fileName}: ${item.id || i} hat eine HTTP-Quelle`, hasHttpSource);
  }

  idsByDate.set(date, ids);

  if (typeof day?.meta?.count === 'number') {
    if (day.meta.condensed === false) {
      ok(`${fileName}: voller Tag count (${day.meta.count}) entspricht items (${items.length})`, day.meta.count === items.length);
    } else if (day.meta.condensed === true) {
      ok(`${fileName}: verdichteter Tag count (${day.meta.count}) ist mindestens items (${items.length})`, day.meta.count >= items.length);
    }
  }

  const indexEntry = indexDays.find((d) => d.date === date);
  if (indexEntry && typeof day?.meta?.count === 'number') {
    ok(`${fileName}: Index-Count ${indexEntry.count} entspricht meta.count ${day.meta.count}`, indexEntry.count === day.meta.count);
  }

  if (day.summary !== null && day.summary !== undefined) {
    ok(`${fileName}: summary ist Objekt`, typeof day.summary === 'object' && !Array.isArray(day.summary));
    if (day.summary && typeof day.summary === 'object') {
      ok(`${fileName}: summary.text ist String`, typeof day.summary.text === 'string');
      ok(`${fileName}: summary.sentences ist Array`, Array.isArray(day.summary.sentences));
      if (day.summary.dropped !== undefined) {
        ok(`${fileName}: summary.dropped ist Array`, Array.isArray(day.summary.dropped));
        for (const [di, dropped] of (day.summary.dropped || []).entries()) {
          const validString = typeof dropped === 'string' && dropped.trim().length > 0;
          const validObject = dropped && typeof dropped === 'object'
            && typeof dropped.sentence === 'string'
            && typeof dropped.reason === 'string';
          ok(`${fileName}: dropped[${di}] ist String oder {sentence, reason}`, validString || validObject);
        }
      }
    }
  }
}

const summariesPath = path.join(DAY_DIR, 'daily-summaries.json');
ok('daily-summaries.json vorhanden', fs.existsSync(summariesPath));
try {
  const summaries = readJson(summariesPath);
  ok('daily-summaries.json hat days-Objekt', summaries && typeof summaries.days === 'object' && !Array.isArray(summaries.days));
} catch (e) {
  ok(`daily-summaries.json gültig (${e.message})`, false);
}

for (const rel of [path.join('data', 'brief.json'), path.join('src', 'data', 'brief.json')]) {
  const file = path.join(ROOT, rel);
  ok(`${rel} vorhanden`, fs.existsSync(file));
  try {
    const flat = readJson(file);
    ok(`${rel} ist Array`, Array.isArray(flat));
    // Die vom Suchindex und RSS genutzten Flat-Einträge müssen auf eine
    // tatsächlich gebaute Detailseite zeigen: dieselbe ID in der Tagesdatei.
    if (Array.isArray(flat) && rel.endsWith(path.join('src', 'data', 'brief.json'))) {
      const orphan = flat.filter((it) => it?.id && isIsoDate(it.date) && !idsByDate.get(it.date)?.has(it.id));
      ok('src/data/brief.json: jeder referenzierbare Eintrag liegt in seiner Tagesdatei', orphan.length === 0);
      if (orphan.length) console.log('  verwaiste IDs:', orphan.slice(0, 5).map((it) => `${it.date}/${it.id}`).join(', '));
    }
  } catch (e) {
    ok(`${rel} gültiges JSON (${e.message})`, false);
  }
}

console.log(`\nbrief-integrity: ${fileNames.length} Tage, ${indexDates.size} Index-Einträge, ${totalItems} Einträge geprüft, ${checked} Prüfungen.`);
if (failed) {
  console.error(`brief-integrity tests failed: ${failed}`);
  process.exit(1);
}
console.log('brief-integrity tests passed');
