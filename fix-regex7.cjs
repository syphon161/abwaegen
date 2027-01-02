const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

// Remove duplicate VOTE_DECISION_RE at line 1296 (0-indexed 1295) and the comment before it
// Also remove the duplicate VOTE_STRONG_RE if any
for (let i = 0; i < lines.length; i++) {
  // Remove duplicate VOTE_DECISION_RE at line 1296 (0-indexed 1295)
  if (i === 1295 && lines[i].includes('VOTE_DECISION_RE')) {
    lines[i] = '';
  }
  // Remove comment line before it if it's the "Tatsächliche..." comment
  if (i === 1294 && lines[i].includes('Tats') && lines[i].includes('Abstimmungs')) {
    lines[i] = '';
  }
}

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Done');