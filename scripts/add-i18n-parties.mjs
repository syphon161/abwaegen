import fs from 'node:fs';

const langs = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];

const parties = JSON.parse(fs.readFileSync('src/data/parties.json', 'utf8'));

const emptyObj = () => Object.fromEntries(langs.map(l => [l, l === 'de' ? '' : '']));

for (const party of parties) {
  // Top-level scalar fields
  party.name_i18n = emptyObj();
  party.name_i18n.de = party.name;
  party.short_i18n = emptyObj();
  party.short_i18n.de = party.short;
  party.overview_i18n = emptyObj();
  party.overview_i18n.de = party.overview;
  party.program_i18n = emptyObj();
  party.program_i18n.de = party.program;

  // Topics
  for (const [topicKey, topic] of Object.entries(party.topics || {})) {
    topic.position_i18n = emptyObj();
    topic.position_i18n.de = topic.position;
    topic.costs_i18n = emptyObj();
    topic.costs_i18n.de = topic.costs;
    topic.feasibility_i18n = emptyObj();
    topic.feasibility_i18n.de = topic.feasibility;
    topic.criticism_i18n = emptyObj();
    topic.criticism_i18n.de = topic.criticism;
    topic.factcheck_i18n = emptyObj();
    topic.factcheck_i18n.de = topic.factcheck;
  }

  // Controversies
  for (const c of party.controversies || []) {
    c.title_i18n = emptyObj();
    c.title_i18n.de = c.title;
    c.summary_i18n = emptyObj();
    c.summary_i18n.de = c.summary;
    c.status_i18n = emptyObj();
    c.status_i18n.de = c.status;
    c.sourceLabel_i18n = emptyObj();
    c.sourceLabel_i18n.de = c.sourceLabel;
  }
}

fs.writeFileSync('src/data/parties.json', JSON.stringify(parties, null, 2) + '\n');
console.log(`Updated ${parties.length} parties with i18n fields.`);
