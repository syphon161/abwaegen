import fs from 'fs';
let content = fs.readFileSync('data/argument-themen.json', 'utf8');

// Fix the cannabis entry (first pro entry in cannabis topic)
// This is the entry at lines 1957-1995

// Fix sourceUrl
content = content.replace(
  '"sourceUrl": "https://www.bundesgesundheitsamt.de/"',
  '"sourceUrl": "https://www.bundesgesundheitsministerium.de/"'
);

// Fix sourceLabel
content = content.replace(
  '"sourceLabel": "Bundesgesundheitsamt: Evaluation",',
  '"sourceLabel": "Bundesministerium für Gesundheit",'
);

// Fix sourceType
content = content.replace(
  '"sourceType": "Behörde",',
  '"sourceType": "Ministerium",'
);

// Fix reasoning
content = content.replace(
  'Nach projections des Bundesamtes für öffentliche Gesundheit können regulierte Märkte die Qualitätssicherung sicherstellen und Schwarzmarktstrukturen untergraben. Die Rechtslage in Kanada und einigen US-Bundesstaaten wird evaluiert.',
  'Das Bundesministerium für Gesundheit verweist auf Erfahrungen aus Ländern mit regulierten Cannabis-Märkten. Diese zeigen, dass staatlich kontrollierte Abgabe die Produktqualität sichern und Schwarzmarktstrukturen zurückdrängen kann.'
);

// Fix sourceLabel_i18n
content = content.replace(
  '"de": "Bundesgesundheitsamt: Evaluation",',
  '"de": "Bundesministerium für Gesundheit",'
);

// Fix reasoning_i18n
content = content.replace(
  '"de": "Nach projections des Bundesamtes für öffentliche Gesundheit können regulierte Märkte die Qualitätssicherung sicherstellen und Schwarzmarktstrukturen untergraben. Die Rechtslage in Kanada und einigen US-Bundesstaaten wird evaluiert.",',
  '"de": "Das Bundesministerium für Gesundheit verweist auf Erfahrungen aus Ländern mit regulierten Cannabis-Märkten. Diese zeigen, dass staatlich kontrollierte Abgabe die Produktqualität sichern und Schwarzmarktstrukturen zurückdrängen kann.",'
);

// Fix sourceLabel_i18n
content = content.replace(
  '"de": "Bundesgesundheitsamt: Evaluation",',
  '"de": "Bundesministerium für Gesundheit",'
);

fs.writeFileSync('data/argument-themen.json', content, 'utf8');
console.log('Done');