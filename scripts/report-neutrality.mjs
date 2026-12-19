import { readFile, writeFile } from 'node:fs/promises';

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'));

const brief = await readJson('src/data/brief.json');
const parties = await readJson('src/data/parties.json');
const elections = await readJson('src/data/elections.json');
const args = await readJson('src/data/arguments.json');
const changelog = await readJson('src/data/changelog.json');

const briefWithSource = brief.filter((b) => Array.isArray(b.sources) && b.sources.length > 0).length;
const argClaims = args.flatMap((a) => [...(a.pro || []), ...(a.contra || [])]);
const argWithSource = argClaims.filter((c) => c.sourceUrl).length;
const totalItems = brief.length + argClaims.length;
const sourcedItems = briefWithSource + argWithSource;
const sourceCoverage = totalItems === 0 ? 0 : Number((sourcedItems / totalItems).toFixed(2));

const topicIds = [...new Set(parties.flatMap((p) => Object.keys(p.topics || {})))];
const topicCoverage = topicIds.map((id) => {
  const covered = parties.filter((p) => p.topics?.[id]?.source).length;
  return { topic: id, covered, total: parties.length };
});

const report = {
  generatedAt: new Date().toISOString().slice(0, 10),
  sourceCoverage,
  partyCount: parties.length,
  programCount: parties.filter((p) => p.programUrl).length,
  briefCount: brief.length,
  argumentCount: args.length,
  electionCount: elections.length,
  proContraBalance: args.length ? Number((args.reduce((n, a) => n + (a.pro?.length || 0), 0) / Math.max(1, args.reduce((n, a) => n + (a.contra?.length || 0), 0))).toFixed(2)) : null,
  topicCoverage,
  briefSourceMix: {
    amtlich: brief.filter((b) => b.sources?.some((s) => /bundeswahlleiter|bundesregierung|bundestag|bmas|gesetze-im-internet|dip\.bundestag/.test(s.url))).length,
    partei: brief.filter((b) => b.sources?.some((s) => /spd\.de|cdu\.de|gruene\.de|fdp\.de|die-linke\.de|afd\.de|csu\.de/.test(s.url))).length,
    sonstige: brief.filter((b) => b.sources?.some((s) => !/bundeswahlleiter|bundesregierung|bundestag|bmas|gesetze-im-internet|dip\.bundestag|spd\.de|cdu\.de|gruene\.de|fdp\.de|die-linke\.de|afd\.de|csu\.de/.test(s.url))).length
  },
  externalConnections: 0,
  status: 'Quellenbasierte Einträge mit Primärquellen-Links; laufend aktualisiert'
};

const text = JSON.stringify(report, null, 2) + '\n';
await writeFile('src/data/neutrality-report.json', text);
await writeFile('public/neutrality-report.json', text);
console.log('Report generated from data files.');
