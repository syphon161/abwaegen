#!/usr/bin/env node
/**
 * Verdrahtungs- und Zeitplan-Check für die Daily-Brief-Cron-Läufe:
 *   wrangler.toml (0 6-23 * * * UTC) -> src/worker.js scheduled()
 *   -> Filter auf deutsche Ortszeit (00:00, 09:00, 12:00, 15:00, 18:00, 21:00)
 *   -> GitHub workflow_dispatch
 * Stellt außerdem sicher, dass kein GitHub-Zeitplan denselben Lauf doppelt auslöst.
 * Der echte Dispatch braucht GITHUB_TOKEN in Cloudflare und wird hier nicht ausgeführt.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  BERLIN_UPDATE_HOURS,
  BERLIN_UPDATE_SLOTS,
  berlinClock,
  isBriefUpdateSlot,
} from '../src/lib/brief-schedule.mjs';

const ROOT = process.cwd();
const errors = [];
const notes = [];
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// 1) Worker-Zeitplan
const EXPECTED_CRONS = ['0 6-23 * * *'];
const wrangler = read('wrangler.toml');
const cronsBlock = wrangler.match(/crons\s*=\s*\[([^\]]*)\]/s);
const crons = cronsBlock ? [...cronsBlock[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
for (const expected of EXPECTED_CRONS) {
  if (!crons.includes(expected)) errors.push(`wrangler.toml: Cron "${expected}" fehlt (gefunden: ${crons.join(', ') || 'keine'}).`);
}
for (const actual of crons) {
  if (!EXPECTED_CRONS.includes(actual)) errors.push(`wrangler.toml: unerwarteter Cron "${actual}" (erwartet ${EXPECTED_CRONS.join(', ')}).`);
}
if (!/GITHUB_TOKEN/.test(wrangler)) errors.push('wrangler.toml: GITHUB_TOKEN ist nicht dokumentiert.');

// 2) Worker-Code
const worker = read('src/worker.js');
if (!/async\s+scheduled\s*\(/.test(worker)) errors.push('src/worker.js: scheduled-Handler fehlt.');
if (!/triggerGithubWorkflow\s*\(/.test(worker)) errors.push('src/worker.js: scheduled löst triggerGithubWorkflow nicht aus.');
if (!/from\s+['"]\.\/lib\/brief-schedule\.mjs['"]/.test(worker)) errors.push('src/worker.js: Import aus ./lib/brief-schedule.mjs fehlt.');
if (!/isBriefUpdateSlot\s*\(/.test(worker)) errors.push('src/worker.js: scheduled filtert nicht mit isBriefUpdateSlot auf die deutschen Update-Zeiten.');
const expectedBlock = worker.match(/EXPECTED_CRONS\s*=\s*\[([^\]]*)\]/);
const expectedCrons = expectedBlock ? [...expectedBlock[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]) : [];
if (!expectedBlock) errors.push('src/worker.js: EXPECTED_CRONS fehlt.');
else {
  for (const expected of EXPECTED_CRONS) {
    if (!expectedCrons.includes(expected)) errors.push(`src/worker.js: EXPECTED_CRONS enthält "${expected}" nicht (gefunden: ${expectedCrons.join(', ') || 'keine'}).`);
  }
  for (const actual of expectedCrons) {
    if (!EXPECTED_CRONS.includes(actual)) errors.push(`src/worker.js: EXPECTED_CRONS enthält unerwarteten Cron "${actual}".`);
  }
}
if (!/actions\/workflows\/\$\{workflow\}\/dispatches/.test(worker)) errors.push('src/worker.js: Dispatch-URL (actions/workflows/.../dispatches) fehlt.');
if (!/console\.error\(/.test(worker)) errors.push('src/worker.js: Fehler werden nicht mit console.error geloggt.');

// 3) Berliner Zielzeiten: genau 00:00, 09:00, 12:00, 15:00, 18:00 und 21:00.
const expectedHours = [0, 9, 12, 15, 18, 21];
if (JSON.stringify(BERLIN_UPDATE_HOURS) !== JSON.stringify(expectedHours)) {
  errors.push(`src/lib/brief-schedule.mjs: Zielstunden ${BERLIN_UPDATE_HOURS.join(', ')} statt ${expectedHours.join(', ')}.`);
}
if (BERLIN_UPDATE_SLOTS.some((slot) => (slot.minute ?? 0) !== 0)) {
  errors.push('src/lib/brief-schedule.mjs: Update-Slots müssen auf Minute 0 liegen.');
}

// Cron-Ausdruck (Minute Stunde Tag Monat Wochentag) auf erlaubte UTC-Stunden prüfen.
function parseUtcHours(cron) {
  const parts = String(cron || '').trim().split(/\s+/);
  if (parts.length !== 5) return null;
  const [minute, hour, dom, month, dow] = parts;
  if (minute !== '0' || dom !== '*' || month !== '*' || dow !== '*') return null;
  const hours = new Set();
  for (const part of hour.split(',')) {
    if (/^\d+$/.test(part)) {
      const n = Number(part);
      if (n < 0 || n > 23) return null;
      hours.add(n);
    } else if (/^\d+-\d+$/.test(part)) {
      const [a, b] = part.split('-').map(Number);
      if (a < 0 || b > 23 || a > b) return null;
      for (let h = a; h <= b; h++) hours.add(h);
    } else {
      return null;
    }
  }
  return hours;
}

const allowedUtcHours = parseUtcHours(EXPECTED_CRONS[0]);
if (!allowedUtcHours) {
  errors.push(`Cron "${EXPECTED_CRONS[0]}" konnte nicht als stündlicher UTC-Zeitplan gelesen werden.`);
} else {
  const winterCases = [
    ['2026-01-15T23:00:00Z', '2026-01-16', '00:00', true],
    ['2026-01-16T08:00:00Z', '2026-01-16', '09:00', true],
    ['2026-01-16T11:00:00Z', '2026-01-16', '12:00', true],
    ['2026-01-16T14:00:00Z', '2026-01-16', '15:00', true],
    ['2026-01-16T17:00:00Z', '2026-01-16', '18:00', true],
    ['2026-01-16T20:00:00Z', '2026-01-16', '21:00', true],
    ['2026-01-15T22:00:00Z', '2026-01-15', '23:00', false],
    ['2026-01-16T07:00:00Z', '2026-01-16', '08:00', false],
    ['2026-01-16T21:00:00Z', '2026-01-16', '22:00', false],
  ];
  const summerCases = [
    ['2026-07-15T22:00:00Z', '2026-07-16', '00:00', true],
    ['2026-07-16T07:00:00Z', '2026-07-16', '09:00', true],
    ['2026-07-16T10:00:00Z', '2026-07-16', '12:00', true],
    ['2026-07-16T13:00:00Z', '2026-07-16', '15:00', true],
    ['2026-07-16T16:00:00Z', '2026-07-16', '18:00', true],
    ['2026-07-16T19:00:00Z', '2026-07-16', '21:00', true],
    ['2026-07-15T23:00:00Z', '2026-07-16', '01:00', false],
    ['2026-07-16T06:00:00Z', '2026-07-16', '08:00', false],
    ['2026-07-16T20:00:00Z', '2026-07-16', '22:00', false],
  ];
  for (const [iso, date, label, expected] of [...winterCases, ...summerCases]) {
    const clock = berlinClock(iso);
    if (!clock || clock.date !== date || clock.label !== label) {
      errors.push(`brief-schedule: ${iso} ergibt ${clock ? `${clock.date} ${clock.label}` : 'ungültige Zeit'} statt ${date} ${label}.`);
    }
    if (isBriefUpdateSlot(iso) !== expected) {
      errors.push(`brief-schedule: ${iso} (${date} ${label} Berlin) müsste ${expected ? 'ein Update-Slot sein' : 'kein Update-Slot sein'}.`);
    }
  }

  // Ganzes Jahr 2026: jeder Berliner Kalendertag hat genau die sechs Zielslots,
  // alle erlaubten Cron-Stunden zusammen decken sie ab, und keine Stunde außerhalb
  // des Cron-Fensters wäre nötig.
  const perBerlinDate = new Map();
  const start = Date.UTC(2025, 11, 31, 0, 0, 0);
  const end = Date.UTC(2027, 0, 1, 23, 0, 0);
  for (let t = start; t <= end; t += 60 * 60 * 1000) {
    const clock = berlinClock(t);
    if (!clock) continue;
    if (clock.date < '2026-01-01' || clock.date > '2026-12-31') continue;
    const inCronWindow = allowedUtcHours.has(new Date(t).getUTCHours());
    const slot = isBriefUpdateSlot(t);
    if (slot && !inCronWindow) {
      errors.push(`brief-schedule: Slot ${clock.date} ${clock.label} Berlin liegt außerhalb des Cron-Fensters ${EXPECTED_CRONS[0]}.`);
    }
    if (!slot) continue;
    if (!perBerlinDate.has(clock.date)) perBerlinDate.set(clock.date, []);
    perBerlinDate.get(clock.date).push(clock.label);
  }
  const expectedLabels = ['00:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
  const dates = [...perBerlinDate.keys()].sort();
  if (dates.length !== 365) {
    errors.push(`brief-schedule: ${dates.length} Berliner Tage im Jahr 2026 abgedeckt statt 365.`);
  }
  for (const date of dates) {
    const labels = perBerlinDate.get(date).slice().sort();
    if (JSON.stringify(labels) !== JSON.stringify(expectedLabels)) {
      errors.push(`brief-schedule: ${date} hat Update-Zeiten ${labels.join(', ') || 'keine'} statt ${expectedLabels.join(', ')}.`);
    }
  }
  notes.push(`Zeitplan: ${EXPECTED_CRONS[0]} deckt 2026 alle 365 Tage mit je sechs Berliner Update-Slots ab (00:00, 09:00, 12:00, 15:00, 18:00, 21:00).`);
}

// 4) Ziel-Workflow
const workflowName = (worker.match(/DEFAULT_WORKFLOW\s*=\s*["']([^"']+)["']/) || [])[1];
const workflowPath = workflowName ? path.join(ROOT, '.github/workflows', workflowName) : null;
if (!workflowName || !workflowPath || !fs.existsSync(workflowPath)) {
  errors.push(`GitHub-Workflow "${workflowName || 'unbekannt'}" nicht gefunden.`);
} else {
  const wf = fs.readFileSync(workflowPath, 'utf8');
  if (!/workflow_dispatch\s*:/.test(wf)) errors.push(`${workflowName}: workflow_dispatch fehlt. Der Worker kann ihn ohne diesen Eintrag nicht auslösen.`);
  if (/^\s*schedule\s*:/m.test(wf)) errors.push(`${workflowName}: eigener GitHub-Zeitplan vorhanden. Das würde einen Doppellauf mit dem Worker-Cron verursachen, bitte entfernen.`);
  notes.push(`${workflowName}: workflow_dispatch vorhanden, kein eigener Zeitplan.`);
}

// 5) Alle Brief-Workflows: kein GitHub-Zeitplan (Worker-Cron ist der einzige Auslöser)
const wfDir = path.join(ROOT, '.github/workflows');
if (fs.existsSync(wfDir)) {
  for (const file of fs.readdirSync(wfDir).filter((f) => /^update-brief.*\.ya?ml$/i.test(f))) {
    const wf = fs.readFileSync(path.join(wfDir, file), 'utf8');
    const cronLines = [...wf.matchAll(/^\s*-\s*cron\s*:\s*["']([^"']+)["']/gm)].map((m) => m[1]);
    for (const cron of cronLines) errors.push(`${file}: GitHub-Zeitplan "${cron}" gefunden. Doppellauf mit Worker-Cron vermeiden.`);
  }
}

if (errors.length) {
  console.error('[check-worker-cron] Fehler:');
  for (const e of errors.slice(0, 40)) console.error('  - ' + e);
  if (errors.length > 40) console.error(`  ... und ${errors.length - 40} weitere`);
  process.exit(1);
}
for (const n of notes) console.log('[check-worker-cron] ' + n);
console.log(`[check-worker-cron] OK: Worker-Cron ${EXPECTED_CRONS.join(', ')} ist mit dem GitHub-Workflow verdrahtet, kein doppelter Zeitplan.`);
