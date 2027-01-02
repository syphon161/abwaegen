const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

// Remove the duplicate VOTE_DECISION_RE at line 1319 (0-indexed 1318) and the comment before it
// Also need to fix the VOTE_STRONG_RE if it has issues
for (let i = 0; i < lines.length; i++) {
  // Remove duplicate VOTE_DECISION_RE (second occurrence)
  if (i >= 1317 && i <= 1319 && lines[i].includes('VOTE_DECISION_RE')) {
    lines[i] = '';
  }
  // Fix VOTE_STRONG_RE if it has ++ber
  if (lines[i].includes('VOTE_STRONG_RE') && lines[i].includes('++ber')) {
    lines[i] = 'const VOTE_STRONG_RE = /(?![\\p{L}])(?:abstimm[\\p{L}]*|abgestimmt|namentlich[\\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}]))(?![\\p{L}])/iu;';
  }
}

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Done');