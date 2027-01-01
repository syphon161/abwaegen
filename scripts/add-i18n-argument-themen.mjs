import fs from 'node:fs';

const langs = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];

const emptyObj = () => Object.fromEntries(langs.map(l => [l, l === 'de' ? '' : '']));

const data = JSON.parse(fs.readFileSync('src/data/argument-themen.json', 'utf8'));

for (const t of data.topics) {
  t.topic_i18n = emptyObj(); t.topic_i18n.de = t.topic;
  t.question_i18n = emptyObj(); t.question_i18n.de = t.question;
  t.lead_i18n = emptyObj(); t.lead_i18n.de = t.lead;

  for (const p of t.pro || []) {
    p.claim_i18n = emptyObj(); p.claim_i18n.de = p.claim;
    p.reasoning_i18n = emptyObj(); p.reasoning_i18n.de = p.reasoning;
    p.sourceLabel_i18n = emptyObj(); p.sourceLabel_i18n.de = p.sourceLabel;
  }
  for (const c of t.contra || []) {
    c.claim_i18n = emptyObj(); c.claim_i18n.de = c.claim;
    c.reasoning_i18n = emptyObj(); c.reasoning_i18n.de = c.reasoning;
    c.sourceLabel_i18n = emptyObj(); c.sourceLabel_i18n.de = c.sourceLabel;
  }
}

fs.writeFileSync('src/data/argument-themen.json', JSON.stringify(data, null, 2) + '\n');
console.log(`Updated ${data.topics.length} argument topics with i18n fields.`);
