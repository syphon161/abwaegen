import { readFile, writeFile } from 'node:fs/promises';

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'));

const briefData = await readJson('src/data/brief.json');
const parties = await readJson('src/data/parties.json');
const elections = await readJson('src/data/elections.json');
const args = await readJson('src/data/arguments.json');
const sources = await readJson('src/data/sources.json');
const programme = await readJson('src/data/programme.json');
const landtag = await readJson('src/data/landtagswahlen.json');
const changelog = []; // self-maintained changelog removed; GitHub commits are the public history

const brief = Array.isArray(briefData?.items) ? briefData.items : (Array.isArray(briefData) ? briefData : []);
const argClaims = args.flatMap((a) => [...(a.pro || []), ...(a.contra || [])]);

const hasSource = (s) => !!(s && typeof s.url === 'string' && /^https?:\/\//.test(s.url) && typeof s.label === 'string' && s.label.trim());
const briefWithSource = brief.filter((b) => Array.isArray(b.sources) && b.sources.some(hasSource)).length;
const argWithSource = argClaims.filter((c) => typeof c.sourceUrl === 'string' && /^https?:\/\//.test(c.sourceUrl) && typeof c.sourceLabel === 'string' && c.sourceLabel.trim()).length;

const partyTopicEntries = parties.flatMap((p) => Object.values(p.topics || {}));
const partyTopicWithSource = partyTopicEntries.filter((t) => typeof t?.source === 'string' && /^https?:\/\//.test(t.source) && typeof t?.sourceDate === 'string' && t.sourceDate.trim()).length;

const totalItems = brief.length + argClaims.length + partyTopicEntries.length;
const sourcedItems = briefWithSource + argWithSource + partyTopicWithSource;
const sourceCoverage = totalItems === 0 ? 0 : Number((sourcedItems / totalItems).toFixed(4));

// Kennzahlen für die Startseite: direkt aus den Daten gezählt, nichts geschätzt.
const sourceItems = Array.isArray(sources?.items) ? sources.items : [];
const linkedSources = sourceItems.filter((s) => s?.ok === true && /^https?:\/\//.test(String(s?.url || ''))).length;
const programmeParties = Array.isArray(programme?.parties) ? programme.parties : [];
const linkedProgrammes = programmeParties.filter((p) => /^https?:\/\//.test(String(p?.url || ''))).length;
const landtagStates = Array.isArray(landtag) ? landtag : [];
const statesWithResult = landtagStates.filter((s) => s?.lastElection && Array.isArray(s.lastElection.parties) && s.lastElection.parties.length > 0).length;

const topicIds = [...new Set(parties.flatMap((p) => Object.keys(p.topics || {})))];
const topicCoverage = topicIds.map((id) => {
  const covered = parties.filter((p) => {
    const t = p.topics?.[id];
    return typeof t?.source === 'string' && /^https?:\/\//.test(t.source);
  }).length;
  return { topic: id, covered, total: parties.length, missing: Math.max(0, parties.length - covered) };
});

const factions = [
  { id: 'spd', label: 'SPD', patterns: [/\bspd\b/i, /sozialdemokrat/i] },
  { id: 'cdu-csu', label: 'CDU/CSU (Union)', patterns: [/\bcdu\b/i, /\bcsu\b/i, /\bunion\b/i, /christdemokrat/i, /christlich-soziale union/i] },
  { id: 'gruene', label: 'Bündnis 90/Die Grünen', patterns: [/\bgr(ü|u)ne(n)?\b/i, /b(ü|u)ndnis 90/i] },
  { id: 'fdp', label: 'FDP', patterns: [/\bfdp\b/i, /freie demokrat/i] },
  { id: 'afd', label: 'AfD', patterns: [/\bafd\b/i, /alternative f(ü|u)r deutschland/i] },
  { id: 'linke', label: 'Die Linke', patterns: [/\bdie linke\b/i, /\blinke\b/i, /linksfraktion/i] },
  { id: 'bsw', label: 'BSW', patterns: [/\bbsw\b/i, /b(ü|u)ndnis sahra wagenknecht/i] },
  { id: 'fraktionslos', label: 'Fraktionslos / Sonstige', patterns: [/\bfraktionslos\b/i] },
];

function briefText(b) {
  const src = (b.sources || []).map((s) => `${s.label || ''} ${s.url || ''}`).join(' ');
  const tags = (b.tags || []).join(' ');
  return `${b.title || ''} ${b.summary || ''} ${tags} ${src}`;
}

const factionCounts = factions.map((f) => {
  const count = brief.filter((b) => f.patterns.some((p) => p.test(briefText(b)))).length;
  return { id: f.id, label: f.label, count, share: brief.length ? Number((count / brief.length).toFixed(4)) : 0 };
});
const noFactionRefCount = brief.filter((b) => !factions.some((f) => f.patterns.some((p) => p.test(briefText(b))))).length;

const briefSourceMix = {
  amtlich: brief.filter((b) => b.sources?.some((s) => /bundeswahlleiter|bundesregierung|bundestag|bundesrat|bmas|gesetze-im-internet|dip\.bundestag|bundesverfassungsgericht|verwaltungsgerichte|bundesanzeiger/.test(String(s.url||'')))).length,
  partei: brief.filter((b) => b.sources?.some((s) => /spd\.de|cdu\.de|csu\.de|gruene\.de|fdp\.de|die-linke\.de|afd\.de|bsw-vg\.de|freie-waehler\.de|voltdeutschland\.org|tierrechte\.de|die-partei\.de|oedp\.de|piratenpartei\.de|die-heimat\.de|dkp\.de/.test(String(s.url||'')))).length,
  sonstige: 0,
};
briefSourceMix.sonstige = Math.max(0, brief.length - brief.filter((b) => b.sources?.some((s) => /bundeswahlleiter|bundesregierung|bundestag|bundesrat|bmas|gesetze-im-internet|dip\.bundestag|bundesverfassungsgericht|verwaltungsgerichte|bundesanzeiger|spd\.de|cdu\.de|csu\.de|gruene\.de|fdp\.de|die-linke\.de|afd\.de|bsw-vg\.de|freie-waehler\.de|voltdeutschland\.org|tierrechte\.de|die-partei\.de|oedp\.de|piratenpartei\.de|die-heimat\.de|dkp\.de/.test(String(s.url||'')))).length);

const gaps = [];
for (const p of parties) {
  if (!p.programUrl) gaps.push({ type: 'party', id: p.id, field: 'programUrl', label: `Partei ${p.short || p.name}: Programm-URL fehlt` });
  for (const [topicId, t] of Object.entries(p.topics || {})) {
    if (!t?.source) gaps.push({ type: 'party-topic', id: `${p.id}/${topicId}`, field: 'source', label: `${p.short || p.name} / ${topicId}: Quelle fehlt` });
    if (!t?.sourceDate) gaps.push({ type: 'party-topic', id: `${p.id}/${topicId}`, field: 'sourceDate', label: `${p.short || p.name} / ${topicId}: Quelldatum fehlt` });
  }
}
for (const b of brief) {
  if (!Array.isArray(b.sources) || !b.sources.some(hasSource)) gaps.push({ type: 'brief', id: b.id, field: 'sources', label: `Brief ${b.date || b.id}: Quelle fehlt` });
}
for (const a of args) {
  for (const side of ['pro','contra']) {
    for (const c of (a[side] || [])) {
      if (!c.sourceUrl) gaps.push({ type: 'argument', id: `${a.id}/${side}/${c.id}`, field: 'sourceUrl', label: `Argument ${a.id} ${side}/${c.id}: Quelle fehlt` });
      if (!c.sourceDate) gaps.push({ type: 'argument', id: `${a.id}/${side}/${c.id}`, field: 'sourceDate', label: `Argument ${a.id} ${side}/${c.id}: Quelldatum fehlt` });
    }
  }
}

const report = {
  generatedAt: new Date().toISOString().slice(0, 10),
  sourceCoverage,
  sourceCoverageDetail: {
    totalItems,
    sourcedItems,
    brief: { total: brief.length, sourced: briefWithSource },
    arguments: { total: argClaims.length, sourced: argWithSource },
    partyTopics: { total: partyTopicEntries.length, sourced: partyTopicWithSource },
  },
  partyCount: parties.length,
  programCount: parties.filter((p) => typeof p.programUrl === 'string' && /^https?:\/\//.test(p.programUrl)).length,
  briefCount: brief.length,
  argumentCount: args.length,
  claimCount: argClaims.length,
  electionCount: elections.length,
  proContraBalance: args.length ? Number((args.reduce((n, a) => n + (a.pro?.length || 0), 0) / Math.max(1, args.reduce((n, a) => n + (a.contra?.length || 0), 0))).toFixed(2)) : null,
  proCount: args.reduce((n, a) => n + (a.pro?.length || 0), 0),
  contraCount: args.reduce((n, a) => n + (a.contra?.length || 0), 0),
  topicCoverage,
  briefSourceMix,
  briefFactionShare: {
    method: 'Automatische Heuristik: gezählt wird, wenn Fraktions-/Parteiname in Titel, Zusammenfassung, Tags oder Quellen eines Brief-Eintrags vorkommt. Ein Eintrag kann mehrere Fraktionen enthalten. Einträge ohne Fraktionsbezug werden separat ausgewiesen.',
    totalBriefs: brief.length,
    noFactionRefCount,
    noFactionRefShare: brief.length ? Number((noFactionRefCount / brief.length).toFixed(4)) : 0,
    items: factionCounts,
  },
  gaps: gaps.slice(0, 200),
  gapCount: gaps.length,
  correctionsCount: Array.isArray(changelog) ? changelog.length : 0,
  linkedSources,
  linkedSourcesTotal: sourceItems.length,
  linkedProgrammes,
  linkedProgrammesTotal: programmeParties.length,
  statesWithResult,
  statesTotal: landtagStates.length,
  externalConnections: 0,
  status: gaps.length === 0 ? 'Quellenbasiert geprüft: keine fehlenden Pflichtfelder gefunden' : `Quellenbasiert geprüft: ${gaps.length} Lücke(n) sichtbar markiert`
};

const text = JSON.stringify(report, null, 2) + '\n';
await writeFile('src/data/neutrality-report.json', text);
await writeFile('data/neutrality-report.json', text);
await writeFile('public/neutrality-report.json', text);
console.log('Report generated from data files.');
