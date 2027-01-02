const fs = require('fs');
const content = fs.readFileSync('data/taten/bundestag-21-abstimmungen.json', 'utf8');
const data = JSON.parse(content);
const items = data.items;
let count630 = 0, count628 = 0, count629 = 0;
for (const item of items) {
  const t = item.totals;
  const sum = (t.yes||0) + (t.no||0) + (t.abstain||0) + (t.no_show||0);
  if (sum === 630) count630++;
  else if (sum === 628) count628++;
  else if (sum === 629) count629++;
}
console.log('Total items:', items.length);
console.log('Sum 630:', count630);
console.log('Sum 628:', count628);
console.log('Sum 629:', count629);

const oddItems = items.filter(item => {
  const t = item.totals;
  const sum = (t.yes||0) + (t.no||0) + (t.abstain||0) + (t.no_show||0);
  return sum === 628 || sum === 629;
});
console.log('Items with 628 or 629:', oddItems.length);
oddItems.slice(0, 10).forEach(item => {
  console.log('  id:', item.id, 'result:', item.result, 'totals:', JSON.stringify(item.totals));
});