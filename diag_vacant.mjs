import fs from 'node:fs';

const ROOT = 'C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix';
const data = JSON.parse(fs.readFileSync(ROOT + '/data/taten/bundestag-21-abstimmungen.json', 'utf8'));
const items = data.items;

function sumOf(t) { return (t.yes||0)+(t.no||0)+(t.abstain||0)+(t.no_show||0)+(t.other||0); }

// Chronologisch sortieren
const dated = items.filter(i => i.date).sort((a,b) => a.date.localeCompare(b.date));

const badIds = ['aw-poll-6528','aw-poll-6455','aw-poll-6451','aw-poll-6452'];

// Für jede schlechte Abstimmung: zeitnahe gute Abstimmung (Summe 630) suchen
for (const badId of badIds) {
  const bad = items.find(i => i.id === badId);
  const badNum = badId.replace('aw-poll-','');
  const badSum = sumOf(bad.totals);
  // nächste gute zeitlich davor und danach
  const before = [...dated].reverse().find(i => i.date <= bad.date && sumOf(i.totals) === 630 && i.id !== badId);
  const after = dated.find(i => i.date >= bad.date && sumOf(i.totals) === 630 && i.id !== badId);
  console.log(`\n##### ${badId} am ${bad.date}, Summe=${badSum} #####`);
  console.log('Titel:', bad.title);
  console.log('Nächste gute davor:', before ? `${before.id} ${before.date} sum=${sumOf(before.totals)}` : 'keine');
  console.log('Nächste gute danach:', after ? `${after.id} ${after.date} sum=${sumOf(after.totals)}` : 'keine');
}

// Alle Abstimmungen mit Summe != 630 auflisten (zeitlicher Verlauf)
console.log('\n=== Alle Abstimmungen mit Summe != 630 (chronologisch) ===');
for (const i of dated) {
  const s = sumOf(i.totals);
  if (s !== 630) console.log(`${i.date}  ${i.id}  sum=${s}  ${i.title.slice(0,70)}`);
}
