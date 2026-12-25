#!/usr/bin/env node
/**
 * Verdrahtungs-Check für die täglichen Cron-Läufe:
 *   wrangler.toml (0 6, 12, 18 UTC) -> src/worker.js scheduled() -> GitHub workflow_dispatch
 * Stellt außerdem sicher, dass kein GitHub-Zeitplan denselben Lauf doppelt auslöst.
 * Der echte Dispatch braucht GITHUB_TOKEN in Cloudflare und wird hier nicht ausgeführt.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const notes = [];
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// 1) Worker-Zeitplan
const EXPECTED_CRONS = ['0 6 * * *', '0 12 * * *', '0 18 * * *'];
const wrangler = read('wrangler.toml');
const cronsBlock = wrangler.match(/crons\s*=\s*\[([^\]]*)\]/s);
const crons = cronsBlock ? [...cronsBlock[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
for (const expected of EXPECTED_CRONS) {
  if (!crons.includes(expected)) errors.push(`wrangler.toml: Cron "${expected}" fehlt (gefunden: ${crons.join(', ') || 'keine'}).`);
}
if (!/GITHUB_TOKEN/.test(wrangler)) errors.push('wrangler.toml: GITHUB_TOKEN ist nicht dokumentiert.');

// 2) Worker-Code
const worker = read('src/worker.js');
if (!/async\s+scheduled\s*\(/.test(worker)) errors.push('src/worker.js: scheduled-Handler fehlt.');
if (!/triggerGithubWorkflow\s*\(/.test(worker)) errors.push('src/worker.js: scheduled löst triggerGithubWorkflow nicht aus.');
const expectedBlock = worker.match(/EXPECTED_CRONS\s*=\s*\[([^\]]*)\]/);
const expectedCrons = expectedBlock ? [...expectedBlock[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]) : [];
if (!expectedBlock) errors.push('src/worker.js: EXPECTED_CRONS fehlt.');
else {
  for (const expected of EXPECTED_CRONS) {
    if (!expectedCrons.includes(expected)) errors.push(`src/worker.js: EXPECTED_CRONS enthält "${expected}" nicht (gefunden: ${expectedCrons.join(', ') || 'keine'}).`);
  }
}
if (!/actions\/workflows\/\$\{workflow\}\/dispatches/.test(worker)) errors.push('src/worker.js: Dispatch-URL (actions/workflows/.../dispatches) fehlt.');
if (!/console\.error\(/.test(worker)) errors.push('src/worker.js: Fehler werden nicht mit console.error geloggt.');

// 3) Ziel-Workflow
const workflowName = (worker.match(/DEFAULT_WORKFLOW\s*=\s*["']([^"']+)["']/) || [])[1];
const workflowPath = workflowName ? path.join(ROOT, '.github/workflows', workflowName) : null;
if (!workflowName || !workflowPath || !fs.existsSync(workflowPath)) {
  errors.push(`GitHub-Workflow "${workflowName || 'unbekannt'}" nicht gefunden.`);
} else {
  const wf = fs.readFileSync(workflowPath, 'utf8');
  if (!/workflow_dispatch\s*:/.test(wf)) errors.push(`${workflowName}: workflow_dispatch fehlt – der Worker kann ihn nicht auslösen.`);
  if (/^\s*schedule\s*:/m.test(wf)) errors.push(`${workflowName}: eigener GitHub-Zeitplan vorhanden – Doppellauf mit Worker-Cron. Bitte entfernen.`);
  notes.push(`${workflowName}: workflow_dispatch vorhanden, kein eigener Zeitplan.`);
}

// 4) Alle Brief-Workflows: kein GitHub-Zeitplan (Worker-Cron ist der einzige Auslöser)
const wfDir = path.join(ROOT, '.github/workflows');
if (fs.existsSync(wfDir)) {
  for (const file of fs.readdirSync(wfDir).filter((f) => /^update-brief.*\.ya?ml$/i.test(f))) {
    const wf = fs.readFileSync(path.join(wfDir, file), 'utf8');
    const cronLines = [...wf.matchAll(/^\s*-\s*cron\s*:\s*["']([^"']+)["']/gm)].map((m) => m[1]);
    for (const cron of cronLines) errors.push(`${file}: GitHub-Zeitplan "${cron}" – Doppellauf mit Worker-Cron vermeiden.`);
  }
}

if (errors.length) {
  console.error('[check-worker-cron] Fehler:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
for (const n of notes) console.log('[check-worker-cron] ' + n);
console.log(`[check-worker-cron] OK: Worker-Cron ${EXPECTED_CRONS.join(', ')} ist mit dem GitHub-Workflow verdrahtet, kein doppelter Zeitplan.`);
