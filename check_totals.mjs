import fs from 'fs';
const data = JSON.parse(fs.readFileSync('data/swiper.json', 'utf8'));
const cards = data.cards;
let count630 = 0;
let count628 = 0;
let count629 = 0;
let others = [];
for (const card of cards) {
  const t = card.totals;
  const sum = (t.yes||0) + (t.no||0) + (t.abstain||0) + (t.no_show||0);
  if (sum === 630) count630++;
  else if (sum === 628) count628++;
  else if (sum === 629) count629++;
  else others.push({id: card.id, sum, totals: t});
}
console.log('Total cards:', cards.length);
console.log('Sum 630:', count630);
console.log('Sum 628:', count628);
console.log('Sum 629:', count629);
console.log('Others:', others.length);
if (others.length > 0) {
  console.log('First 10 others:');
  others.slice(0, 10).forEach(o => console.log('  ', o.id, 'sum=', o.sum, 'totals:', JSON.stringify(o.totals)));
}