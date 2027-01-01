import fs from 'node:fs';

const langs = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];

const emptyObj = () => Object.fromEntries(langs.map(l => [l, l === 'de' ? '' : '']));

const args = JSON.parse(fs.readFileSync('src/data/arguments.json', 'utf8'));

for (const a of args) {
  a.title_i18n = emptyObj(); a.title_i18n.de = a.title;
  a.context_i18n = emptyObj(); a.context_i18n.de = a.context;
  a.status_i18n = emptyObj(); a.status_i18n.de = a.status;
  a.costs_i18n = emptyObj(); a.costs_i18n.de = a.costs;
  a.feasibility_i18n = emptyObj(); a.feasibility_i18n.de = a.feasibility;
  a.factcheck_i18n = emptyObj(); a.factcheck_i18n.de = a.factcheck;
  a.notes_i18n = emptyObj(); a.notes_i18n.de = a.notes;

  for (const p of a.pro || []) {
    p.claim_i18n = emptyObj(); p.claim_i18n.de = p.claim;
    p.sourceLabel_i18n = emptyObj(); p.sourceLabel_i18n.de = p.sourceLabel;
    if (p.source2Label) { p.source2Label_i18n = emptyObj(); p.source2Label_i18n.de = p.source2Label; }
    if (p.sourceNote) { p.sourceNote_i18n = emptyObj(); p.sourceNote_i18n.de = p.sourceNote; }
  }
  for (const c of a.contra || []) {
    c.claim_i18n = emptyObj(); c.claim_i18n.de = c.claim;
    c.sourceLabel_i18n = emptyObj(); c.sourceLabel_i18n.de = c.sourceLabel;
    if (c.source2Label) { c.source2Label_i18n = emptyObj(); c.source2Label_i18n.de = c.source2Label; }
    if (c.sourceNote) { c.sourceNote_i18n = emptyObj(); c.sourceNote_i18n.de = c.sourceNote; }
  }
}

fs.writeFileSync('src/data/arguments.json', JSON.stringify(args, null, 2) + '\n');
console.log(`Updated ${args.length} arguments with i18n fields.`);
