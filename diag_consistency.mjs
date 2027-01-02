import fs from 'node:fs';
import crypto from 'node:crypto';

const ROOT = 'C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix';
const a = fs.readFileSync(ROOT + '/data/taten/bundestag-21-abstimmungen.json', 'utf8');
const b = fs.readFileSync(ROOT + '/src/data/taten/bundestag-21-abstimmungen.json', 'utf8');
console.log('identical bytes:', a === b);
console.log('md5 data   :', crypto.createHash('md5').update(a).digest('hex'));
console.log('md5 srcdata:', crypto.createHash('md5').update(b).digest('hex'));

const data = JSON.parse(a);
console.log('meta.count:', data.meta.count, 'items:', data.items.length);

// Struktur des ersten Items
const it = data.items[0];
console.log('\nItem keys:', Object.keys(it));
console.log('factions[0]:', JSON.stringify(it.factions[0], null, 1));

// Konsistenzprüfung über alle Items
const FIELDS = ['yes','no','abstain','no_show','other'];
let problems = 0;
const badTotal = [];
for (const item of data.items) {
  const t = item.totals || {};
  // Fraktionssummen je Feld
  const fieldSum = Object.fromEntries(FIELDS.map(f => [f, 0]));
  for (const fac of (item.factions || [])) {
    for (const f of FIELDS) fieldSum[f] += Number(fac.counts?.[f]) || 0;
  }
  for (const f of FIELDS) {
    if (fieldSum[f] !== (Number(t[f]) || 0)) {
      problems++;
      console.log('MISMATCH', item.id, f, 'fractions=', fieldSum[f], 'totals=', t[f]);
    }
  }
  const grand = FIELDS.reduce((s,f)=>s+(Number(t[f])||0),0);
  if (grand !== 630) badTotal.push({ id: item.id, date: item.date, grand, missing: 630-grand });
}
console.log('\nFeld-Summen-Probleme:', problems);
console.log('Items != 630:', badTotal.length);
console.log(JSON.stringify(badTotal, null, 1));

// Gibt es Items ohne Datum/Quelle?
const noDate = data.items.filter(i => !i.date).map(i => i.id);
const noUrl = data.items.filter(i => !i.source?.url).map(i => i.id);
console.log('ohne Datum:', noDate);
console.log('ohne source.url:', noUrl);

// Eindeutige Fraktionslabels
const labels = new Set();
for (const i of data.items) for (const f of (i.factions||[])) labels.add(f.fraction);
console.log('Fraktionslabels:', [...labels]);
