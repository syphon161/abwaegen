import fs from 'node:fs';

const langs = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];

const profiles = JSON.parse(fs.readFileSync('src/data/source-profiles.json', 'utf8'));

for (const p of profiles) {
  // type_i18n
  p.type_i18n = {};
  for (const lang of langs) {
    p.type_i18n[lang] = p.type;
  }
  // reason_i18n
  p.reason_i18n = {};
  for (const lang of langs) {
    p.reason_i18n[lang] = p.reason;
  }
  // limits_i18n
  p.limits_i18n = {};
  for (const lang of langs) {
    p.limits_i18n[lang] = p.limits;
  }
  // status_i18n
  p.status_i18n = {};
  for (const lang of langs) {
    p.status_i18n[lang] = p.status;
  }
}

fs.writeFileSync('src/data/source-profiles.json', JSON.stringify(profiles, null, 2) + '\n');
console.log(`Updated ${profiles.length} source profiles with i18n fields.`);
