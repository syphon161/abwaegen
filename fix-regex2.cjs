const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

// Fix VOTE_DECISION_RE - replace the entire line
content = content.replace(
  /const VOTE_DECISION_RE = \/.*\/iu;/,
  "const VOTE_DECISION_RE = /(?<![\\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:ß|ss)t|oss(?:en)?|ießen)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\\p{L}]*\\s+abstimmung|abstimmung\\s+(?:über|zum|zur|findet|fand|erfolgt)\\b)(?![\\p{L}])/iu;"
);

// Fix VOTE_STRONG_RE similarly
content = content.replace(
  /const VOTE_STRONG_RE = \/.*\/iu;/,
  "const VOTE_STRONG_RE = /(?<![\\p{L}])(?:abstimm[\\p{L}]*|abgestimmt|namentlich[\\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}]))(?![\\p{L}])/iu;"
);

fs.writeFileSync(path, content, 'utf8');
console.log('Done');