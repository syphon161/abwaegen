import { readFile, writeFile } from 'node:fs/promises';

const readJson = async (p) => JSON.parse(await readFile(p, 'utf8'));

const briefData = await readJson('src/data/brief.json');
const parties = await readJson('src/data/parties.json');
const elections = await readJson('src/data/elections.json');
const args = await readJson('src/data/arguments.json');
const argumentThemen = await readJson('src/data/argument-themen.json');
const sources = await readJson('src/data/sources.json');
const programme = await readJson('src/data/programme.json');
const landtag = await readJson('src/data/landtagswahlen.json');
const swiper = await readJson('src/data/swiper.json');
const aussagenData = await readJson('src/data/aussagen.json');
const versprechenData = await readJson('src/data/versprechen.json');
const changelog = []; // self-maintained changelog removed; GitHub commits are the public history

const brief = Array.isArray(briefData?.items) ? briefData.items : (Array.isArray(briefData) ? briefData : []);
const argClaims = args.flatMap((a) => [...(a.pro || []), ...(a.contra || [])]);
const swiperCards = Array.isArray(swiper?.cards) ? swiper.cards : [];
const aussagen = Array.isArray(aussagenData?.items) ? aussagenData.items : [];
const versprechen = Array.isArray(versprechenData?.items) ? versprechenData.items : [];

const isHomepageUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const p = new URL(url);
    const path = p.pathname.replace(/\/+$/, '');
    return path === '' && !p.search && (!p.hash || p.hash.length <= 1);
  } catch { return false; }
};
const isDocumentUrl = (url) => typeof url === 'string' && /^https?:\/\//.test(url) && !isHomepageUrl(url);
const hasDocumentUrl = (s) => !!(s && isDocumentUrl(s.url));
const hasSource = (s) => !!(s && hasDocumentUrl(s) && typeof s.label === 'string' && s.label.trim());
const hasDatedSource = (s) => hasSource(s) && typeof s.date === 'string' && s.date.trim().length > 0;
const hasDatedUrl = (s) => !!(s && isDocumentUrl(s.url) && typeof s.date === 'string' && s.date.trim().length > 0);
const briefWithSource = brief.filter((b) => Array.isArray(b.sources) && b.sources.some(hasSource)).length;
const argWithSource = argClaims.filter((c) => typeof c.sourceUrl === 'string' && isDocumentUrl(c.sourceUrl) && typeof c.sourceLabel === 'string' && c.sourceLabel.trim()).length;

// argument-themen.json claims
const themenClaims = argumentThemen.topics.flatMap((t) => [...(t.pro || []), ...(t.contra || [])]);
const themenWithSource = themenClaims.filter((c) => typeof c.sourceUrl === 'string' && isDocumentUrl(c.sourceUrl) && typeof c.sourceLabel === 'string' && c.sourceLabel.trim()).length;

const partyTopicEntries = parties.flatMap((p) => Object.values(p.topics || {}));
const partyTopicWithSource = partyTopicEntries.filter((t) => typeof t?.source === 'string' && isDocumentUrl(t.source) && typeof t?.sourceDate === 'string' && t.sourceDate.trim()).length;

const swiperWithSource = swiperCards.filter((c) => hasDatedSource(c.source)).length;
const aussagenWithSource = aussagen.filter((a) => hasDatedSource(a.source)).length;
const versprechenWithSource = versprechen.filter((v) => hasDatedUrl(v.fundstelle)).length;

const totalItems = brief.length + argClaims.length + partyTopicEntries.length + swiperCards.length + aussagen.length + versprechen.length + themenClaims.length;
const sourcedItems = briefWithSource + argWithSource + partyTopicWithSource + swiperWithSource + aussagenWithSource + versprechenWithSource + themenWithSource;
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

const AMT_IDENT = /bundeswahlleiter|bundesregierung|bundestag|bundesrat|bmas|gesetze-im-internet|dip\.bundestag|bundesverfassungsgericht|verwaltungsgerichte|bundesanzeiger|destatis|ec\.europa\.eu\/commission|commission\.europa\.eu/;
const PARTY_IDENT = /spd\.de|cdu\.de|csu\.de|gruene\.de|fdp\.de|die-linke\.de|afd\.de|bsw-vg\.de|freie-waehler\.de|voltdeutschland\.org|tierrechte\.de|die-partei\.de|oedp\.de|piratenpartei\.de|die-heimat\.de|dkp\.de/;
const briefSourceMix = {
  amtlich: brief.filter((b) => b.sources?.some((s) => AMT_IDENT.test(String(s.url||'')))).length,
  partei: brief.filter((b) => b.sources?.some((s) => PARTY_IDENT.test(String(s.url||'')))).length,
  sonstige: 0,
};
briefSourceMix.sonstige = Math.max(0, brief.length - brief.filter((b) => b.sources?.some((s) => AMT_IDENT.test(String(s.url||'')) || PARTY_IDENT.test(String(s.url||'')))).length);

const gaps = [];
for (const p of parties) {
  if (!p.programUrl) gaps.push({ type: 'party', id: p.id, field: 'programUrl', label: `Partei ${p.short || p.name}: Programm-URL fehlt` });
  for (const [topicId, t] of Object.entries(p.topics || {})) {
    if (!t?.source || isHomepageUrl(t.source)) {
      gaps.push({ type: 'party-topic', id: `${p.id}/${topicId}`, field: 'source', label: isHomepageUrl(t.source) ? `${p.short || p.name} / ${topicId}: Quelle verweist nur auf Startseite` : `${p.short || p.name} / ${topicId}: Quelle fehlt` });
    }
    if (!t?.sourceDate) gaps.push({ type: 'party-topic', id: `${p.id}/${topicId}`, field: 'sourceDate', label: `${p.short || p.name} / ${topicId}: Quelldatum fehlt` });
  }
}
for (const b of brief) {
  const sources = Array.isArray(b.sources) ? b.sources : [];
  const validSources = sources.filter(hasSource);
  if (!validSources.length) {
    if (sources.some((s) => s?.url && isHomepageUrl(s.url))) {
      gaps.push({ type: 'brief', id: b.id, field: 'sources', label: `Brief ${b.date || b.id}: Quelle verweist nur auf Startseite` });
    } else {
      gaps.push({ type: 'brief', id: b.id, field: 'sources', label: `Brief ${b.date || b.id}: Quelle fehlt` });
    }
  }
}
for (const a of args) {
  for (const side of ['pro','contra']) {
    for (const c of (a[side] || [])) {
      if (!c.sourceUrl || isHomepageUrl(c.sourceUrl)) {
        gaps.push({ type: 'argument', id: `${a.id}/${side}/${c.id}`, field: 'sourceUrl', label: isHomepageUrl(c.sourceUrl) ? `Argument ${a.id} ${side}/${c.id}: Quelle verweist nur auf Startseite` : `Argument ${a.id} ${side}/${c.id}: Quelle fehlt` });
      }
      if (!c.sourceDate) gaps.push({ type: 'argument', id: `${a.id}/${side}/${c.id}`, field: 'sourceDate', label: `Argument ${a.id} ${side}/${c.id}: Quelldatum fehlt` });
    }
  }
}
for (const t of argumentThemen.topics || []) {
  for (const side of ['pro','contra']) {
    for (const c of (t[side] || [])) {
      const claimId = `${t.slug}/${side}:${String(c.claim || '').slice(0, 40)}`;
      if (!c.sourceUrl || isHomepageUrl(c.sourceUrl)) {
        gaps.push({ type: 'argument-themen', id: claimId, field: 'sourceUrl', label: isHomepageUrl(c.sourceUrl) ? `Themenargument ${t.slug} ${side}: Quelle verweist nur auf Startseite` : `Themenargument ${t.slug} ${side}: Quelle fehlt` });
      }
      if (!c.sourceDate) gaps.push({ type: 'argument-themen', id: claimId, field: 'sourceDate', label: `Themenargument ${t.slug} ${side}: Quelldatum fehlt` });
    }
  }
}
for (const c of swiperCards) {
  if (!c?.source?.url || isHomepageUrl(c.source?.url)) {
    gaps.push({ type: 'swiper', id: c.id, field: 'source.url', label: isHomepageUrl(c.source?.url) ? `Swiper ${c.id || c.titleSimple || 'Karte'}: Abstimmungsquelle verweist nur auf Startseite` : `Swiper ${c.id || c.titleSimple || 'Karte'}: Abstimmungsquelle fehlt` });
  }
  if (!c?.source?.date) gaps.push({ type: 'swiper', id: c.id, field: 'source.date', label: `Swiper ${c.id || c.titleSimple || 'Karte'}: Quelldatum fehlt` });
  if (!c?.proSource?.url || isHomepageUrl(c.proSource?.url)) {
    gaps.push({ type: 'swiper', id: c.id, field: 'proSource.url', label: isHomepageUrl(c.proSource?.url) ? `Swiper ${c.id || c.titleSimple || 'Karte'}: Pro-Quelle verweist nur auf Startseite` : `Swiper ${c.id || c.titleSimple || 'Karte'}: Pro-Quelle fehlt` });
  }
  if (!c?.contraSource?.url || isHomepageUrl(c.contraSource?.url)) {
    gaps.push({ type: 'swiper', id: c.id, field: 'contraSource.url', label: isHomepageUrl(c.contraSource?.url) ? `Swiper ${c.id || c.titleSimple || 'Karte'}: Contra-Quelle verweist nur auf Startseite` : `Swiper ${c.id || c.titleSimple || 'Karte'}: Contra-Quelle fehlt` });
  }
  // Die UI (swiper.astro) nutzt factionsSource mit Fallback auf source; fehlt beides, ist es eine Lücke.
  if (!c?.factionsSource?.url && !c?.source?.url) gaps.push({ type: 'swiper', id: c.id, field: 'factionsSource.url', label: `Swiper ${c.id || c.titleSimple || 'Karte'}: Fraktionsquelle fehlt` });
  else if (c?.factionsSource?.url && isHomepageUrl(c.factionsSource.url) && (!c?.source?.url || isHomepageUrl(c.source?.url))) {
    gaps.push({ type: 'swiper', id: c.id, field: 'factionsSource.url', label: `Swiper ${c.id || c.titleSimple || 'Karte'}: Fraktionsquelle verweist nur auf Startseite` });
  }
}
for (const a of aussagen) {
  if (!a?.source?.url || isHomepageUrl(a.source?.url)) {
    gaps.push({ type: 'aussage', id: a.id, field: 'source.url', label: isHomepageUrl(a.source?.url) ? `Aussage ${a.id || a.speaker || 'Eintrag'}: Quelle verweist nur auf Startseite` : `Aussage ${a.id || a.speaker || 'Eintrag'}: Quelle fehlt` });
  }
  if (!a?.source?.date) gaps.push({ type: 'aussage', id: a.id, field: 'source.date', label: `Aussage ${a.id || a.speaker || 'Eintrag'}: Quelldatum fehlt` });
}
for (const v of versprechen) {
  if (!v?.fundstelle?.url || isHomepageUrl(v.fundstelle?.url)) {
    gaps.push({ type: 'versprechen', id: v.id, field: 'fundstelle.url', label: isHomepageUrl(v.fundstelle?.url) ? `Versprechen ${v.id || v.title || 'Eintrag'}: Fundstelle verweist nur auf Startseite` : `Versprechen ${v.id || v.title || 'Eintrag'}: Fundstellen-URL fehlt` });
  }
  if (!v?.fundstelle?.date) gaps.push({ type: 'versprechen', id: v.id, field: 'fundstelle.date', label: `Versprechen ${v.id || v.title || 'Eintrag'}: Fundstellendatum fehlt` });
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
    swiper: { total: swiperCards.length, sourced: swiperWithSource },
    aussagen: { total: aussagen.length, sourced: aussagenWithSource },
    versprechen: { total: versprechen.length, sourced: versprechenWithSource },
    argumentThemen: { total: themenClaims.length, sourced: themenWithSource },
  },
  partyCount: parties.length,
  programCount: parties.filter((p) => typeof p.programUrl === 'string' && /^https?:\/\//.test(p.programUrl)).length,
  briefCount: brief.length,
  argumentCount: args.length,
  claimCount: argClaims.length,
  swiperCount: swiperCards.length,
  aussagenCount: aussagen.length,
  versprechenCount: versprechen.length,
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
