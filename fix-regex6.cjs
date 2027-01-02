const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

// Find the line after VOTE_CONTEXT_RE and before hasPoliticalVoteContext
// Insert VOTE_DECISION_RE and VOTE_STRONG_RE there
for (let i = 0; i < lines.length; i++) {
  // Find the comment line "Tatsächliche Abstimmungs-/Beschlusshandlung..."
  if (lines[i].includes('Tats') && lines[i].includes('Abstimmungs') && lines[i].includes('Beschlusshandlung')) {
    // Insert after the comment (i+1)
    lines.splice(i + 1, 0, 
      'const VOTE_DECISION_RE = /(?![\\p{L}])(?:abgestimmt|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}])|zustimmung|angenommen|abgelehnt|beschl(?:ie(?:\\u00df|ss)t|oss(?:en)?|ie\\u00dfen)|beschluss(?:empfehlung|vorlage|fassung)?|namentliche?[\\p{L}]*\\s+abstimmung|abstimmung\\s+(?:\\u00fcber|zum|zur|findet|fand|erfolgt)\\b)(?![\\p{L}])/iu;',
      '',
      '// Nur ausdrückliche Abstimmungs-/Zustimmungssignale rechtfertigen die höchste',
      '// Relevanzstufe vor einem bloßen Beschluss.',
      'const VOTE_STRONG_RE = /(?![\\p{L}])(?:abstimm[\\p{L}]*|abgestimmt|namentlich[\\p{L}]*|angenommen|abgelehnt|zustimmung|stimmt(?:e|en|est)?(?![\\p{L}])[^.!?]{0,100}(?:zu|ab)(?![\\p{L}]))(?![\\p{L}])/iu;',
      ''
    );
    break;
  }
}

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Done');