import fs from 'fs';
const lw = JSON.parse(fs.readFileSync('src/data/landtagswahlen.json', 'utf8'));
console.log('Number of entries:', lw.length);
lw.slice(0, 3).forEach((x, i) => {
  console.log('\nEntry ' + i + ': ' + x.state);
  console.log('lastElection:', x.lastElection ? 'exists' : 'missing');
  if (x.lastElection && x.lastElection.parties) {
    console.log('lastElection.parties count:', x.lastElection.parties.length);
    x.lastElection.parties.slice(0, 2).forEach((p, j) => {
      console.log('  Party ' + j + ': name="' + p.name + '", sharePct=' + p.sharePct + ', type=' + typeof p.sharePct);
    });
  }
});

// Check all entries for parties with sharePct
let allHaveParties = true;
lw.forEach((x, i) => {
  if (!x.lastElection || !x.lastElection.parties) {
    console.log('\nEntry ' + i + ' (' + x.state + '): no lastElection.parties');
    allHaveParties = false;
  } else if (x.lastElection.parties.length === 0) {
    console.log('\nEntry ' + i + ' (' + x.state + '): empty lastElection.parties');
    allHaveParties = false;
  }
});
if (allHaveParties) {
  console.log('\nAll entries have lastElection.parties');
}

// Check sharePct types
let numericCount = 0;
let nonNumericCount = 0;
lw.forEach((x, i) => {
  if (x.lastElection && x.lastElection.parties) {
    x.lastElection.parties.forEach((p, j) => {
      if (typeof p.sharePct === 'number') numericCount++;
      else nonNumericCount++;
    });
  }
});
console.log('\nNumeric sharePct count:', numericCount);
console.log('Non-numeric sharePct count:', nonNumericCount);
