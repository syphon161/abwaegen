#!/usr/bin/env node

// Regressionstests für den Tagesablage-Storage:
// - loadFlat / loadExistingDayFiles
// - Archiv-Merge (Einträge aus Tagesdateien, die das flache Datenbestand nicht
//   mehr trägt, bleiben erhalten)
// - Index-Tageseinträge ohne redundantes summary-Objekt; Tagdateien behalten
//   ihre Zusammenfassung.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dedupeEntries } from '../src/lib/brief-core.mjs';
import { loadFlat, loadExistingDayFiles, resolveStoredCount } from './build-brief-storage.mjs';

let failed = 0;

function ok(name, cond) {
  if (!cond) { console.error('FAIL:', name); failed++; } else { console.log('ok -', name); }
}

function eq(name, actual, expected) {
  ok(`${name} [${JSON.stringify(actual)} statt ${JSON.stringify(expected)}]`, actual === expected);
}

const ROOT = process.cwd();
const DAY_DIR = path.join(ROOT, 'data', 'brief');

// --- loadFlat ----------------------------------------------------------------

const flat = loadFlat();
eq('loadFlat: Einträge geladen', flat.length > 0, true);
ok('loadFlat: alle Einträge haben gültiges Datum', flat.every((e) => /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''))));

// --- loadExistingDayFiles (echte Daten) --------------------------------------

const archive = loadExistingDayFiles();
ok('loadExistingDayFiles: Tagesdateien gelesen', archive.items.length > 0);
ok('loadExistingDayFiles: Titel ohne Datumspräfix', archive.items.every((e) => !/^\d{1,2}\.\d{1,2}\.\d{4}\s*[|\u2013-]/.test(String(e.title || ''))));

// --- Index: keine summary pro Tageseintrag -----------------------------------

const indexPath = path.join(DAY_DIR, 'index.json');
eq('index: Datei vorhanden', fs.existsSync(indexPath), true);
if (fs.existsSync(indexPath)) {
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  ok('index: Tage vorhanden', index.days.length > 0);
  ok('index: keine summary in Tageseinträgen', index.days.every((d) => !('summary' in d)));
  ok('index: Tageseinträge mit date/count/condensed/top', index.days.every((d) => typeof d.date === 'string' && typeof d.count === 'number' && typeof d.condensed === 'boolean' && 'top' in d));
}

// --- Tagdateien behalten summary ----------------------------------------------

const dayFiles = fs.readdirSync(DAY_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
ok('Tagdateien vorhanden', dayFiles.length > 0);
ok('Tagdateien behalten summary-Objekt', dayFiles.every((f) => {
  const d = JSON.parse(fs.readFileSync(path.join(DAY_DIR, f), 'utf8'));
  return 'summary' in d;
}));

// --- Archiv-Merge mit synthetischer Tagesdatei -------------------------------

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-storage-test-'));
const tmpDayDir = path.join(tmp, 'data', 'brief');
fs.mkdirSync(tmpDayDir, { recursive: true });
const synth = {
  id: 'synth-eintrag',
  date: '2026-01-01',
  title: '01.01.2026 | Synth Titel',
  summary: '01.01.2026 | Synth Titel',
  category: 'gesetz',
  status: 'Quellenbasiert (Auszug)',
  sources: [{ label: 'Synth', url: 'https://example.org/synth', date: '2026-01-01' }],
  tags: ['Bundestag'],
  auto: false,
};
fs.writeFileSync(path.join(tmpDayDir, '2026-01-01.json'), JSON.stringify({
  meta: { date: '2026-01-01', count: 1, condensed: false },
  summary: { ai: false, kind: 'titles', text: 'Synth Titel', sentences: [] },
  top: null,
  items: [synth],
}));

const archSynth = loadExistingDayFiles(tmpDayDir);
ok('Archiv: synthetischer Eintrag gefunden', archSynth.items.some((e) => e.id === 'synth-eintrag'));
ok('Archiv: Titel bereinigt (Datumspräfix entfernt)', archSynth.items.length === 1 && archSynth.items[0].title === 'Synth Titel');

// Archiv-Merge: flacher Datenbestand + Tagesdateien, ohne Duplikate.
const merged = dedupeEntries([...flat, ...archSynth.items]);
ok('Archiv-Merge: Eintrag aus Tagesdatei bleibt erhalten', merged.some((e) => e.id === 'synth-eintrag'));
ok('Archiv-Merge: keine Duplikate über title', merged.filter((e) => e.id === 'synth-eintrag').length <= 1);

// Dateiname als verlässliches Datum, wenn meta.date fehlt.
const noMetaItem = {
  id: 'ohne-meta-eintrag',
  date: '2026-02-02',
  title: '02.02.2026 | Eintrag ohne Meta-Datum',
  summary: 'Eintrag ohne Meta-Datum',
  category: 'meldung',
  sources: [{ label: 'Synth', url: 'https://example.org/ohne-meta', date: '2026-02-02' }],
  tags: ['Bundestag'],
  auto: true,
};
fs.writeFileSync(path.join(tmpDayDir, '2026-02-02.json'), JSON.stringify({
  summary: { ai: false, kind: 'titles', text: 'Eintrag ohne Meta-Datum', sentences: [] },
  top: null,
  items: [noMetaItem],
}));
const archNoMeta = loadExistingDayFiles(tmpDayDir);
ok('Archiv: Datei ohne meta.date wird per Dateiname gelesen', archNoMeta.items.some((e) => e.id === 'ohne-meta-eintrag'));
ok('Archiv: Summary ohne meta.date wird nach Dateiname zugeordnet', Boolean(archNoMeta.summaries['2026-02-02']));

// Count-Stabilisierung für verdichtete Tage.
eq('resolveStoredCount: voller Tag nutzt aktuelle Anzahl', resolveStoredCount({ condensed: false, itemCount: 7, previousCount: 9 }), 7);
eq('resolveStoredCount: verdichtet ohne Vorwert nutzt aktuelle Anzahl', resolveStoredCount({ condensed: true, itemCount: 1, previousCount: null }), 1);
eq('resolveStoredCount: verdichtet mit größerem Vorwert behält diesen', resolveStoredCount({ condensed: true, itemCount: 1, previousCount: 8 }), 8);
eq('resolveStoredCount: verdichtet mit kleinerem Vorwert nutzt aktuelle Anzahl', resolveStoredCount({ condensed: true, itemCount: 3, previousCount: 2 }), 3);
eq('resolveStoredCount: ungültiger Vorwert wird ignoriert', resolveStoredCount({ condensed: true, itemCount: 1, previousCount: 'viel' }), 1);

if (failed) {
  console.error(`brief-storage tests failed: ${failed}`);
  process.exit(1);
}
console.log('brief-storage tests passed');
