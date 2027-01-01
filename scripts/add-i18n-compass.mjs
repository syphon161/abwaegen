import fs from 'node:fs';

const langs = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];

const emptyObj = () => Object.fromEntries(langs.map(l => [l, l === 'de' ? '' : '']));

const data = JSON.parse(fs.readFileSync('src/data/compass.json', 'utf8'));

data.title_i18n = emptyObj(); data.title_i18n.de = data.title;
data.note_i18n = emptyObj(); data.note_i18n.de = data.note;

for (const t of data.topics || []) {
  t.label_i18n = emptyObj(); t.label_i18n.de = t.label;
}

for (const q of data.questions || []) {
  q.text_i18n = emptyObj(); q.text_i18n.de = q.text;
}

for (const s of data.scale || []) {
  s.label_i18n = emptyObj(); s.label_i18n.de = s.label;
}

for (const p of data.parties || []) {
  p.name_i18n = emptyObj(); p.name_i18n.de = p.name;
  for (const [qid, pos] of Object.entries(p.positions || {})) {
    pos.label_i18n = emptyObj(); pos.label_i18n.de = pos.label;
    pos.rationale_i18n = emptyObj(); pos.rationale_i18n.de = pos.rationale;
    pos.sourceLabel_i18n = emptyObj(); pos.sourceLabel_i18n.de = pos.sourceLabel;
  }
}

fs.writeFileSync('src/data/compass.json', JSON.stringify(data, null, 2) + '\n');
console.log(`Updated compass with i18n fields: ${data.topics.length} topics, ${data.questions.length} questions, ${data.parties.length} parties.`);
