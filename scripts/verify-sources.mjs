#!/usr/bin/env node
/**
 * Verifies the six content data files against their sources and writes
 * reports/unbelegt.md.
 *
 * Usage:
 *   node scripts/verify-sources.mjs           # check only
 *   node scripts/verify-sources.mjs --fix     # remove failing entries, then write report
 *   SKIP_SOURCE_CHECK=1 ...                  # only used by validate-data.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { runDataVerification } from './lib/data-verification.mjs';

const root = process.cwd();
const fix = process.argv.includes('--fix');
const result = await runDataVerification({ root });
const historyFile = path.join(root, 'reports', 'unbelegt-entfernt.json');
const history = fs.existsSync(historyFile) ? JSON.parse(fs.readFileSync(historyFile, 'utf8')) : [];

const lines = [];
lines.push('# Unbelegte Einträge');
lines.push('');
lines.push(`Stand: ${new Date().toISOString().slice(0, 10)} · automatische Quellenprüfung`);
lines.push('');
lines.push(`Geprüft: ${result.fetched} Quell-URLs · Fehler: ${result.fails.length} · nicht prüfbar: ${result.warns.length}`);
lines.push('');

const fmt = (p) => `| ${p.file} | ${String(p.id).replaceAll('|', '\\|')} | ${String(p.reason).replaceAll('|', '\\|')} |`;

if (fix) {
  const failIds = new Map();
  for (const p of result.fails) {
    if (!failIds.has(p.file)) failIds.set(p.file, new Set());
    failIds.get(p.file).add(p.id);
  }

  const removed = [];
  const writeFile = (name, value) => {
    const src = path.join(root, 'src', 'data', name);
    fs.writeFileSync(src, JSON.stringify(value, null, 2) + '\n');
    const mirror = path.join(root, 'data', name);
    if (fs.existsSync(mirror)) fs.writeFileSync(mirror, JSON.stringify(value, null, 2) + '\n');
  };

  if (failIds.has('aussagen.json')) {
    const file = path.join(root, 'src', 'data', 'aussagen.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ids = failIds.get('aussagen.json');
    const kept = data.items.filter((it) => {
      if (ids.has(it.id)) { removed.push(it.id); return false; }
      return true;
    });
    data.items = kept;
    writeFile('aussagen.json', data);
  }

  if (failIds.has('versprechen.json')) {
    const file = path.join(root, 'src', 'data', 'versprechen.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ids = failIds.get('versprechen.json');
    data.items = data.items.filter((it) => {
      if (ids.has(it.id)) { removed.push(it.id); return false; }
      return true;
    });
    writeFile('versprechen.json', data);
  }

  if (failIds.has('swiper.json')) {
    const file = path.join(root, 'src', 'data', 'swiper.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ids = failIds.get('swiper.json');
    data.cards = data.cards.filter((c) => {
      if (ids.has(c.id)) { removed.push(c.id); return false; }
      return true;
    });
    data.meta.count = data.cards.length;
    writeFile('swiper.json', data);
  }

  if (failIds.has('landtagswahlen.json')) {
    const file = path.join(root, 'src', 'data', 'landtagswahlen.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ids = failIds.get('landtagswahlen.json');
    for (const entry of data) {
      if (ids.has(entry.id) && entry.lastElection) {
        entry.lastElection = null;
        removed.push(entry.id + ' (lastElection)');
      }
    }
    writeFile('landtagswahlen.json', data);
  }

  if (failIds.has('argument-themen.json')) {
    const file = path.join(root, 'src', 'data', 'argument-themen.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const ids = failIds.get('argument-themen.json');
    for (const topic of data.topics || []) {
      for (const side of ['pro', 'contra']) {
        topic[side] = (topic[side] || []).filter((claim) => {
          const id = `${topic.slug}/${side}:${(claim.claim || '').slice(0, 40)}`;
          if (ids.has(id)) { removed.push(id); return false; }
          return true;
        });
      }
      topic.count = (topic.pro || []).length + (topic.contra || []).length;
    }
    writeFile('argument-themen.json', data);
  }

  for (const p of result.fails) history.push({ date: new Date().toISOString().slice(0, 10), file: p.file, id: p.id, reason: p.reason });
  fs.writeFileSync(historyFile, JSON.stringify(history, null, 2) + '\n');
  console.log(`[verify-sources] ${removed.length} Einträge entfernt, Verlauf: reports/unbelegt-entfernt.json`);
} else {
  lines.push('## Fehlgeschlagen (würden mit --fix entfernt)');
  lines.push('');
  lines.push('| Datei | Eintrag | Grund |');
  lines.push('| --- | --- | --- |');
  for (const p of result.fails) lines.push(fmt(p));
  lines.push('');
}

lines.push('## Entfernt (Verlauf)');
lines.push('');
lines.push('| Datum | Datei | Eintrag | Grund |');
lines.push('| --- | --- | --- | --- |');
for (const h of history) lines.push(`| ${h.date} | ${h.file} | ${String(h.id).replaceAll('|', '\\|')} | ${String(h.reason).replaceAll('|', '\\|')} |`);
lines.push('');

lines.push('## Nicht prüfbar (nicht entfernt)');
lines.push('');
lines.push('| Datei | Eintrag | Grund |');
lines.push('| --- | --- | --- |');
for (const p of result.warns) lines.push(fmt(p));
lines.push('');
lines.push('## Hinweise');
lines.push('');
for (const n of [...new Set(result.notes)]) lines.push(`- ${n}`);

fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
fs.writeFileSync(path.join(root, 'reports', 'unbelegt.md'), lines.join('\n') + '\n');

console.log(`[verify-sources] Fehler: ${result.fails.length}, nicht prüfbar: ${result.warns.length}, URLs: ${result.fetched}`);
console.log('[verify-sources] Report: reports/unbelegt.md');
if (!fix && result.fails.length) {
  console.log('[verify-sources] Mit --fix werden die fehlgeschlagenen Einträge entfernt.');
}
if (fix) process.exitCode = 0;
