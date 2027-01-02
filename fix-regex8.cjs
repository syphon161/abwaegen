const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

// Fix the encoding issue in VOTE_DECISION_RE at line 1290 (0-indexed 1289)
if (lines[1289] && lines[1289].includes('VOTE_DECISION_RE')) {
  lines[1289] = 'const VOTE_DECISION_RE = /(?<![\\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:\\u00df|ss)t|oss(?:en)?|ie\\u00dfen)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\\p{L}]*\\s+abstimmung|abstimmung\\s+(?:\\u00fcber|zum|zur|findet|fand|erfolgt)\\b)(?![\\p{L}])/iu;';
}

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Done');