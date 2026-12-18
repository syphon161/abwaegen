import fs from 'fs';

const today = new Date().toISOString().slice(0, 10);
let warnings = 0;

function warn(msg) {
  warnings++;
  console.warn(`WARN [elections]: ${msg}`);
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const landtags = readJson('src/data/landtagswahlen.json');
const elections = readJson('src/data/elections.json');

for (const e of elections) {
  if (!e.date || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
  const status = String(e.status || '').toLowerCase();
  const isUpcomingStatus = /termin|angekündigt|geplant|voraussichtlich/.test(status);
  if (isUpcomingStatus && e.date < today) {
    warn(`elections.json: "${e.name}" (${e.date}) ist als kommend markiert, liegt aber in der Vergangenheit.`);
  }
}

for (const e of landtags) {
  if (!e.date || !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) continue;
  const status = String(e.status || '').toLowerCase();
  const isUpcomingStatus = /termin|angekündigt|geplant|voraussichtlich/.test(status);
  if (isUpcomingStatus && e.date < today) {
    warn(`landtagswahlen.json: "${e.name || e.state}" (${e.date}) ist als kommend/voraussichtlich markiert, liegt aber in der Vergangenheit.`);
  }
}

const nextLandtag = landtags
  .filter((x) => x.date && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.date >= today)
  .sort((a,b)=>a.date.localeCompare(b.date))[0];

if (!nextLandtag) {
  warn(`landtagswahlen.json: Keine zukünftige Wahl gefunden (heute: ${today}). Die Startseite zeigt dann "Keine Wahl terminiert".`);
} else {
  console.log(`[elections] Nächste zukünftige Landtagswahl: ${nextLandtag.name || nextLandtag.state} (${nextLandtag.date})`);
}

const nextElection = elections
  .filter((x) => x.date && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.date >= today)
  .sort((a,b)=>a.date.localeCompare(b.date))[0];
if (!nextElection) {
  warn(`elections.json: Kein zukünftiger Wahltermin gefunden (heute: ${today}).`);
} else {
  console.log(`[elections] Nächster zukünftiger Eintrag (elections.json): ${nextElection.name} (${nextElection.date})`);
}

if (warnings > 0) {
  console.warn(`[elections] ${warnings} Warnung(en). Bitte Wahltermine prüfen.`);
} else {
  console.log('[elections] Wahltermine-Prüfung: keine Warnungen.');
}
