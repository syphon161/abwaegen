import fs from 'node:fs';
const ROOT = 'C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix';
const data = JSON.parse(fs.readFileSync(ROOT + '/data/taten/bundestag-21-abstimmungen.json', 'utf8'));
for (const id of ['aw-poll-6528','aw-poll-6455','aw-poll-6451','aw-poll-6452']) {
  const it = data.items.find(x => x.id === id);
  console.log(id, '| date', it.date);
  console.log('  source   :', it.source?.url, '|', it.source?.date);
  console.log('  apiSource:', it.apiSource?.url);
}
// seats file
const seats = JSON.parse(fs.readFileSync(ROOT + '/data/btw2025-seats.json', 'utf8'));
console.log('seats totalSeats:', seats.meta.totalSeats, 'source:', seats.meta.sourceUrl, seats.meta.sourceDate);