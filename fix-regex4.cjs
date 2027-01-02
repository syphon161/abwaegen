const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

// Fix line 1294 (VOTE_DECISION_RE) - 0-indexed is 1293
// Using Unicode escape sequences: ß = \u00df, ü = \u00fc
lines[1293] = 'const VOTE_DECISION_RE = /(?![\\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:\\u00df|ss)t|oss(?:en)?|ie\\u00dfen)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\\p{L}]*\\s+abstimmung|abstimmung\\s+(?:\\u00fcber|zum|zur|findet|fand|erfolgt)\\b)(?![\\p{L}])/iu;';

// Fix line 1298 (VOTE_STRONG_RE) - 0-indexed is 1297
lines[1297] = 'const VOTE_STRONG_RE = /(?![\\p{L}])(?:abstimm[\\p{L}]*|abgestimmt|namentlich[\\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}]))(?![\\p{L}])/iu;';

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Done');