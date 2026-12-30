#!/usr/bin/env node

// Regressionstest für den atomaren Text-Schreiber der Fetch-Pipeline.
// Er stellt sicher, dass JSON-Dateien vollständig und ohne zurückbleibende
// Temp-Dateien geschrieben werden, auch in neu anzulegenden Verzeichnissen
// und beim wiederholten Überschreiben.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeTextAtomic } from './fetch-brief.mjs';

let failed = 0;
function ok(name, cond) {
  if (!cond) { console.error('FAIL:', name); failed++; } else { console.log('ok -', name); }
}
function eq(name, actual, expected) {
  ok(`${name} [${JSON.stringify(actual)} statt ${JSON.stringify(expected)}]`, actual === expected);
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-atomic-fetch-'));
const file = path.join(root, 'data', 'brief.json');
const payload = JSON.stringify({ tage: ['Meldung mit Umlaut: ä ö ü ß'] }, null, 2) + '\n';

await writeTextAtomic(file, payload);
ok('writeTextAtomic: Datei inklusive neuem Verzeichnis angelegt', fs.existsSync(file));
eq('writeTextAtomic: Inhalt identisch', fs.readFileSync(file, 'utf8'), payload);

const second = JSON.stringify({ count: 2 }, null, 2) + '\n';
await writeTextAtomic(file, second);
eq('writeTextAtomic: Überschreiben ersetzt den Inhalt', fs.readFileSync(file, 'utf8'), second);

// Mehrere Dateien im selben Verzeichnis hinterlassen keine Temp-Reste.
await Promise.all([
  writeTextAtomic(path.join(root, 'a.json'), '{"a":1}'),
  writeTextAtomic(path.join(root, 'b.json'), '{"b":2}'),
  writeTextAtomic(path.join(root, 'c.json'), '{"c":3}'),
]);
const tmpLeftovers = [];
function collectTmp(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTmp(p);
    else if (entry.name.endsWith('.tmp')) tmpLeftovers.push(p);
  }
}
collectTmp(root);
eq('writeTextAtomic: keine Temp-Dateien bleiben zurück', tmpLeftovers.length, 0);
ok('writeTextAtomic: alle parallelen Dateien lesbar',
  fs.existsSync(path.join(root, 'a.json')) && fs.existsSync(path.join(root, 'b.json')) && fs.existsSync(path.join(root, 'c.json')));

fs.rmSync(root, { recursive: true, force: true });

if (failed) {
  console.error(`brief-atomic-write tests failed: ${failed}`);
  process.exit(1);
}
console.log('brief-atomic-write tests passed');
