import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const root = process.cwd();
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const isoDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s + 'T00:00:00Z').getTime());
const isUrl = (s) => typeof s === 'string' && /^https?:\/\/[^\s]+$/i.test(s);
// Platzhalter-Domains duerfen nie als echte Quelle in den Daten landen.
const isPlaceholderUrl = (s) => /(^|\.)example\.(com|org|net|de)(\/|$)|placeholder/i.test(String(s || ''));
const nonEmpty = (s) => typeof s === 'string' && s.trim().length > 0;
function normalizeUrlForCompare(s) {
  try {
    const url = new URL(String(s || ''));
    url.hash = '';
    return `${url.protocol.toLowerCase()}//${url.hostname.toLowerCase()}${url.pathname.replace(/\/$/, '')}${url.search}`.toLowerCase();
  } catch { return String(s || '').trim().toLowerCase().replace(/\/$/, ''); }
}
function registrableDomain(s) {
  try {
    const host = new URL(String(s || '')).hostname.toLowerCase().replace(/^www\./, '');
    const parts = host.split('.').filter(Boolean);
    if (parts.length <= 2) return host;
    return parts.slice(-2).join('.');
  } catch { return ''; }
}
function isProgramSourceUrl(sourceUrl, programUrls) {
  if (!nonEmpty(sourceUrl)) return false;
  const normalized = normalizeUrlForCompare(sourceUrl);
  const domain = registrableDomain(sourceUrl);
  return (programUrls || []).some((programUrl) => {
    if (!nonEmpty(programUrl)) return false;
    if (normalizeUrlForCompare(programUrl) === normalized) return true;
    const programDomain = registrableDomain(programUrl);
    return !!programDomain && !!domain && programDomain === domain;
  });
}
function checkCriticismEntry(loc, field, textValue, i18nDeValue, sourceUrl, sourceLabel, sourceDate, programUrls) {
  const present = nonEmpty(textValue) || nonEmpty(i18nDeValue);
  const anySource = nonEmpty(sourceUrl) || nonEmpty(sourceLabel) || nonEmpty(sourceDate);
  if (!present) {
    if (anySource) err(`${loc}: ${field} Quelle ohne ${field} Text`);
    return;
  }
  if (!isUrl(sourceUrl)) err(`${loc}: ${field} ohne gueltige unabhaengige Quelle (fehlende oder ungueltige URL)`);
  else if (isPlaceholderUrl(sourceUrl)) err(`${loc}: ${field} Quelle ist eine Platzhalter-URL`);
  if (!nonEmpty(sourceLabel)) err(`${loc}: ${field} Quelle ohne sourceLabel`);
  if (!isoDate(sourceDate)) err(`${loc}: ${field} Quelle ohne gueltiges Datum (YYYY-MM-DD)`);
  if (isUrl(sourceUrl) && isProgramSourceUrl(sourceUrl, programUrls)) err(`${loc}: ${field} darf nicht mit der Programmquelle der kritisierten Partei belegt werden`);
}

const errors = [];
const warn = [];
const err = (msg) => errors.push(msg);
const w = (msg) => warn.push(msg);

function checkBrief() {
  const items = read('src/data/brief.json');
  if (!Array.isArray(items) || items.length === 0) { err('brief.json: expected non-empty array'); return; }
  const ids = new Set();
  items.forEach((b, i) => {
    const loc = `brief[${i}](${b?.id ?? '?'})`;
    if (!nonEmpty(b.id)) err(`${loc}: missing id`);
    if (ids.has(b.id)) err(`${loc}: duplicate id`);
    ids.add(b.id);
    if (!isoDate(b.date)) err(`${loc}: invalid/missing date (YYYY-MM-DD)`);
    if (!nonEmpty(b.title)) err(`${loc}: missing title`);
    if (!nonEmpty(b.summary)) err(`${loc}: missing summary`);
    if (!Array.isArray(b.sources) || b.sources.length === 0) err(`${loc}: missing sources`);
    (b.sources || []).forEach((s, j) => {
      const sl = `${loc}.sources[${j}]`;
      if (!nonEmpty(s.label)) err(`${sl}: missing label`);
      if (!isUrl(s.url)) err(`${sl}: invalid/missing url`);
      if (!isoDate(s.date)) err(`${sl}: invalid/missing date (YYYY-MM-DD)`);
      if (s.page !== undefined && s.page !== null && !(typeof s.page === 'number' && Number.isFinite(s.page) && s.page > 0) && !(typeof s.page === 'string' && s.page.trim().length > 0)) err(`${sl}: invalid page`);
    });
  });
}

function checkArguments() {
  const items = read('src/data/arguments.json');
  if (!Array.isArray(items) || items.length === 0) { err('arguments.json: expected non-empty array'); return; }
  const ids = new Set();
  items.forEach((a, i) => {
    const loc = `arguments[${i}](${a?.id ?? '?'})`;
    if (!nonEmpty(a.id)) err(`${loc}: missing id`);
    if (ids.has(a.id)) err(`${loc}: duplicate id`);
    ids.add(a.id);
    if (!nonEmpty(a.title)) err(`${loc}: missing title`);
    if (!isoDate(a.updatedAt)) err(`${loc}: invalid/missing updatedAt (YYYY-MM-DD)`);
    for (const side of ['pro', 'contra']) {
      const arr = a[side];
      if (!Array.isArray(arr) || arr.length === 0) { err(`${loc}: missing ${side} entries`); continue; }
      arr.forEach((c, j) => {
        const cl = `${loc}.${side}[${j}]`;
        if (!nonEmpty(c.claim)) err(`${cl}: missing claim`);
        if (!isUrl(c.sourceUrl)) err(`${cl}: invalid/missing sourceUrl`);
        if (!isoDate(c.sourceDate)) err(`${cl}: invalid/missing sourceDate (YYYY-MM-DD)`);
        if (!nonEmpty(c.sourceLabel)) err(`${cl}: missing sourceLabel`);
        if (c.source2Url && !isUrl(c.source2Url)) err(`${cl}: invalid source2Url`);
        if (c.source2Url && !isoDate(c.source2Date)) err(`${cl}: source2Url present but invalid/missing source2Date`);
        if (c.source2Date && !c.source2Url) err(`${cl}: source2Date present but missing source2Url`);
        if (c.sourcePage !== undefined && c.sourcePage !== null && !(typeof c.sourcePage === 'number' && Number.isFinite(c.sourcePage) && c.sourcePage > 0) && !(typeof c.sourcePage === 'string' && c.sourcePage.trim().length > 0)) err(`${cl}: invalid sourcePage`);
        if (c.source2Page !== undefined && c.source2Page !== null && !(typeof c.source2Page === 'number' && Number.isFinite(c.source2Page) && c.source2Page > 0) && !(typeof c.source2Page === 'string' && c.source2Page.trim().length > 0)) err(`${cl}: invalid source2Page`);
      });
    }
  });
}

function checkElections() {
  const items = read('src/data/elections.json');
  if (!Array.isArray(items) || items.length === 0) { err('elections.json: expected non-empty array'); return; }
  const ids = new Set();
  items.forEach((e, i) => {
    const loc = `elections[${i}](${e?.id ?? '?'})`;
    if (!nonEmpty(e.id)) err(`${loc}: missing id`);
    if (ids.has(e.id)) err(`${loc}: duplicate id`);
    ids.add(e.id);
    if (!nonEmpty(e.name)) err(`${loc}: missing name`);
    if (!isoDate(e.date)) err(`${loc}: invalid/missing date (YYYY-MM-DD)`);
    if (!e.source || !isUrl(e.source.url)) err(`${loc}: missing/invalid source.url`);
    if (!e.source || !nonEmpty(e.source.label)) err(`${loc}: missing source.label`);
    if (!nonEmpty(e.level)) err(`${loc}: missing level`);
  });
}

function checkParties() {
  const items = read('src/data/parties.json');
  if (!Array.isArray(items) || items.length === 0) { err('parties.json: expected non-empty array'); return; }
  const ids = new Set();
  const topicKeys = new Set();
  items.forEach((p) => Object.keys(p.topics || {}).forEach((k) => topicKeys.add(k)));
  let programmeSummary = null;
  try { programmeSummary = read('data/programme-zusammenfassung.json'); } catch { w('programme-zusammenfassung.json: nicht lesbar, Programmquellenpool nur aus parties.json'); }
  const programmePoolByParty = new Map();
  const addProgrammeUrl = (partyId, url) => {
    if (!nonEmpty(partyId) || !nonEmpty(url)) return;
    if (!programmePoolByParty.has(partyId)) programmePoolByParty.set(partyId, new Set());
    programmePoolByParty.get(partyId).add(url);
  };
  for (const summaryParty of programmeSummary?.parties || []) {
    for (const topic of Object.values(summaryParty.topics || {})) {
      for (const statement of topic.statements || []) addProgrammeUrl(summaryParty.id, statement?.source);
      addProgrammeUrl(summaryParty.id, topic.finance?.source);
    }
  }
  const partyById = new Map(items.filter((p) => nonEmpty(p?.id)).map((p) => [p.id, p]));
  items.forEach((p, i) => {
    const loc = `parties[${i}](${p?.id ?? '?'})`;
    if (!nonEmpty(p.id)) err(`${loc}: missing id`);
    if (ids.has(p.id)) err(`${loc}: duplicate id`);
    ids.add(p.id);
    if (!nonEmpty(p.name)) err(`${loc}: missing name`);
    if (!isUrl(p.programUrl)) err(`${loc}: invalid/missing programUrl`);
    else if (isPlaceholderUrl(p.programUrl)) err(`${loc}: programUrl ist eine Platzhalter-URL`);
    if (!isoDate(p.sourceDate)) err(`${loc}: invalid/missing sourceDate (YYYY-MM-DD)`);
    if (!nonEmpty(p.overview)) err(`${loc}: missing overview`);
    const programmePool = [p.programUrl, ...(programmePoolByParty.get(p.id) || [])].filter(nonEmpty);
    for (const key of topicKeys) {
      const t = p.topics?.[key];
      const tl = `${loc}.topics.${key}`;
      if (!t) { err(`${tl}: missing topic entry`); continue; }
      if (!nonEmpty(t.position)) err(`${tl}: missing position`);
      if (!isUrl(t.source)) err(`${tl}: invalid/missing source`);
      else if (isPlaceholderUrl(t.source)) err(`${tl}: source ist eine Platzhalter-URL`);
      if (!nonEmpty(t.costs)) err(`${tl}: missing costs`);
      if (!nonEmpty(t.feasibility)) err(`${tl}: missing feasibility`);
      const topicProgrammePool = [...programmePool, t.source].filter(nonEmpty);
      checkCriticismEntry(tl, 'criticism', t.criticism, t.criticism_i18n?.de, t.criticismSourceUrl, t.criticismSourceLabel, t.criticismSourceDate, topicProgrammePool);
      checkCriticismEntry(tl, 'factcheck', t.factcheck, t.factcheck_i18n?.de, t.factcheckSourceUrl, t.factcheckSourceLabel, t.factcheckSourceDate, topicProgrammePool);
    }
    (p.controversies || []).forEach((c, j) => {
      const cl = `${loc}.controversies[${j}]`;
      if (!nonEmpty(c?.title)) err(`${cl}: missing title`);
      if (!nonEmpty(c?.summary)) err(`${cl}: missing summary`);
      if (!isUrl(c?.sourceUrl)) err(`${cl}: invalid/missing sourceUrl`);
      else if (isPlaceholderUrl(c.sourceUrl)) err(`${cl}: sourceUrl ist eine Platzhalter-URL`);
      if (!nonEmpty(c?.sourceLabel)) err(`${cl}: missing sourceLabel`);
      if (!isoDate(c?.sourceDate)) err(`${cl}: invalid/missing sourceDate (YYYY-MM-DD)`);
      if (isUrl(c?.sourceUrl) && isProgramSourceUrl(c.sourceUrl, programmePool)) err(`${cl}: kritische Aussagen duerfen nicht mit der Programmquelle der kritisierten Partei belegt werden`);
    });
  });
  for (const summaryParty of programmeSummary?.parties || []) {
    const pool = [...(programmePoolByParty.get(summaryParty.id) || []), partyById.get(summaryParty.id)?.programUrl].filter(nonEmpty);
    for (const [topicId, topic] of Object.entries(summaryParty.topics || {})) {
      for (const field of ['kritik', 'faktencheck']) {
        const entry = topic?.[field];
        if (entry === undefined || entry === null) continue;
        const sl = `programme-zusammenfassung[${summaryParty.id}].topics.${topicId}.${field}`;
        if (typeof entry === 'string') {
          if (nonEmpty(entry)) err(`${sl}: Text ohne unabhaengige Quelle`);
          continue;
        }
        if (typeof entry !== 'object') { err(`${sl}: ungueltiger Eintrag`); continue; }
        if (nonEmpty(entry.text)) {
          if (!isUrl(entry.source)) err(`${sl}: ohne gueltige unabhaengige Quelle (fehlende oder ungueltige URL)`);
          else if (isPlaceholderUrl(entry.source)) err(`${sl}: Quelle ist eine Platzhalter-URL`);
          if (!nonEmpty(entry.sourceLabel)) err(`${sl}: Quelle ohne sourceLabel`);
          if (!isoDate(entry.sourceDate)) err(`${sl}: Quelle ohne gueltiges Datum (YYYY-MM-DD)`);
          if (isUrl(entry.source) && isProgramSourceUrl(entry.source, pool)) err(`${sl}: darf nicht mit der Programmquelle der kritisierten Partei belegt werden`);
        } else if (nonEmpty(entry.source) || nonEmpty(entry.sourceLabel) || nonEmpty(entry.sourceDate)) {
          err(`${sl}: Quelle ohne Text`);
        }
      }
    }
  }
}

function checkTopics() {
  const items = read('src/data/topics.json');
  if (!Array.isArray(items) || items.length === 0) { err('topics.json: expected non-empty array'); return; }
  const ids = new Set();
  for (const t of items) {
    const loc = `topics(${t?.id ?? '?'})`;
    if (!nonEmpty(t.id)) err(`${loc}: missing id`);
    if (ids.has(t.id)) err(`${loc}: duplicate id`);
    ids.add(t.id);
    for (const lang of ['de','en','fr','tr','es','it','pl']) {
      if (!nonEmpty(t.label?.[lang])) err(`${loc}: missing label.${lang}`);
      const s = t.simple?.[lang];
      if (!nonEmpty(s)) err(`${loc}: missing simple.${lang}`);
      else {
        const sentences = (s.match(/[.!?](\s|$)/g) || []).length;
        if (sentences < 3) err(`${loc}: simple.${lang} should contain at least 3 sentences`);
      }
    }
    if (!isUrl(t.sourceUrl)) err(`${loc}: invalid/missing sourceUrl`);
    if (!nonEmpty(t.sourceLabel)) err(`${loc}: missing sourceLabel`);
  }
}

function checkGlossary() {
  const items = read('src/data/glossary.json');
  if (!Array.isArray(items) || items.length === 0) { err('glossary.json: expected non-empty array'); return; }
  const ids = new Set();
  for (const g of items) {
    const loc = `glossary(${g?.id ?? '?'})`;
    if (!nonEmpty(g.id)) err(`${loc}: missing id`);
    if (ids.has(g.id)) err(`${loc}: duplicate id`);
    ids.add(g.id);
    for (const lang of ['de','en','fr','tr','es','it','pl']) {
      if (!nonEmpty(g.term?.[lang])) err(`${loc}: missing term.${lang}`);
      if (!nonEmpty(g.def?.[lang])) err(`${loc}: missing def.${lang}`);
    }
  }
}

function checkWahlen() {
  const data = read('src/data/wahlen.json');
  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items) || items.length === 0) { err('wahlen.json: expected non-empty items array'); return; }
  if (!Array.isArray(data) && !nonEmpty(data.fetchedAt)) err('wahlen.json: missing fetchedAt');
  const ids = new Set();
  items.forEach((e, i) => {
    const loc = `wahlen[${i}](${e?.id ?? '?'})`;
    if (!nonEmpty(e.id)) err(`${loc}: missing id`);
    if (ids.has(e.id)) err(`${loc}: duplicate id`);
    ids.add(e.id);
    if (!nonEmpty(e.name)) err(`${loc}: missing name`);
    if (!nonEmpty(e.level)) err(`${loc}: missing level`);
    if (e.date !== null && e.date !== undefined && e.date !== '' && !isoDate(e.date)) err(`${loc}: invalid date format (YYYY-MM-DD)`);
    if (!e.date) w(`${loc}: no date (gap marked - ok)`);
    if (!e.source || !isUrl(e.source.url)) err(`${loc}: missing/invalid source.url`);
    if (!e.source || !nonEmpty(e.source.label)) err(`${loc}: missing source.label`);
    if (!nonEmpty(e.fetchedAt) && !nonEmpty(data.fetchedAt)) err(`${loc}: missing fetchedAt`);
  });
  const hasBundestag = items.some((e) => e.type === 'bundestag');
  const landtage = items.filter((e) => e.type === 'landtag');
  if (!hasBundestag) err('wahlen.json: missing Bundestag entry');
  if (landtage.length < 16) err(`wahlen.json: expected 16 Landtag entries, got ${landtage.length}`);
}

checkBrief();
checkArguments();
checkElections();
checkParties();
checkTopics();
checkGlossary();

function checkBtw2025() {
  const data = read('src/data/btw2025.json');
  if (!data || typeof data !== 'object') { err('btw2025.json: expected object'); return; }
  const n = data.national;
  if (!n || typeof n !== 'object') { err('btw2025.json: missing national'); return; }
  if (!isUrl(data.meta?.sourceUrl)) err('btw2025.json: missing/invalid meta.sourceUrl');
  if (!nonEmpty(data.meta?.sourceLabel)) err('btw2025.json: missing meta.sourceLabel');

  // Union must be combined nationally (official Bundestag result key)
  if (!Object.prototype.hasOwnProperty.call(n, 'CDU/CSU')) err('btw2025.json: national missing CDU/CSU (combined Union)');
  if (Object.prototype.hasOwnProperty.call(n, 'CDU')) err('btw2025.json: national should not contain separate CDU key (use CDU/CSU)');
  if (Object.prototype.hasOwnProperty.call(n, 'CSU')) err('btw2025.json: national should not contain separate CSU key (use CDU/CSU)');

  let sum = 0;
  let hasSonstige = false;
  for (const [k,v] of Object.entries(n)) {
    if (v === null || v === undefined) continue; // no data
    if (typeof v !== 'number' || !Number.isFinite(v)) { err(`btw2025.json: national.${k} must be number or null`); continue; }
    if (v < 0 || v > 100) err(`btw2025.json: national.${k} out of range`);
    sum += v;
    if (k === 'Sonstige') hasSonstige = true;
  }
  if (!hasSonstige) err('btw2025.json: national missing Sonstige');
  if (Math.abs(sum - 100) > 0.25) err(`btw2025.json: sum of national parties + Sonstige is ${sum.toFixed(2)}% (expected ~100%)`);
  else console.log(`[validate-data] btw2025 national sum: ${sum.toFixed(2)}%`);

  // basic state checks
  const states = data.states;
  if (!Array.isArray(states) || states.length !== 16) err(`btw2025.json: expected 16 states, got ${Array.isArray(states)?states.length:0}`);
}

checkWahlen();

function checkArgumentThemen() {
  const data = read('src/data/argument-themen.json');
  const topics = Array.isArray(data) ? data : data?.topics;
  if (!Array.isArray(topics) || topics.length === 0) { err('argument-themen.json: expected non-empty topics array'); return; }
  const slugs = new Set();
  topics.forEach((t, i) => {
    const loc = `argument-themen[${i}](${t?.slug ?? '?'})`;
    if (!nonEmpty(t.slug)) err(`${loc}: missing slug`);
    if (slugs.has(t.slug)) err(`${loc}: duplicate slug`);
    slugs.add(t.slug);
    if (!nonEmpty(t.topic)) err(`${loc}: missing topic`);
    if (!nonEmpty(t.question)) err(`${loc}: missing question`);
    if (!nonEmpty(t.lead)) err(`${loc}: missing lead`);
    if (!isoDate(t.stand)) err(`${loc}: invalid/missing stand (YYYY-MM-DD)`);
    for (const side of ['pro', 'contra']) {
      const arr = t[side];
      if (!Array.isArray(arr) || arr.length < 3) { err(`${loc}: ${side} must have at least 3 entries`); continue; }
      arr.forEach((a, j) => {
        const al = `${loc}.${side}[${j}]`;
        if (!nonEmpty(a.claim)) err(`${al}: missing claim`);
        if (!nonEmpty(a.reasoning)) err(`${al}: missing reasoning`);
        if (!isUrl(a.sourceUrl)) err(`${al}: invalid/missing sourceUrl`);
        if (!isoDate(a.sourceDate)) err(`${al}: invalid/missing sourceDate (YYYY-MM-DD)`);
        if (!nonEmpty(a.sourceLabel)) err(`${al}: missing sourceLabel`);
        if (!nonEmpty(a.sourceType)) err(`${al}: missing sourceType`);
        if (a.contested !== undefined && typeof a.contested !== 'boolean') err(`${al}: contested must be boolean when present`);
      });
    }
    const n = (t.pro?.length || 0) + (t.contra?.length || 0);
    if (t.count !== undefined && t.count !== n) err(`${loc}: count ${t.count} does not match actual ${n}`);
  });
  console.log(`[validate-data] argument-themen: ${topics.length} topics`);
}

checkArgumentThemen();
checkBtw2025();

// Cross-directory sync validation: verify brief.json matches between src/data/ and data/
function checkSync() {
  const srcPath = path.join('src/data', 'brief.json');
  const destPath = path.join('data', 'brief.json');

  try {
    const srcExists = fs.existsSync(srcPath);
    const destExists = fs.existsSync(destPath);

    if (srcExists && destExists) {
      const srcContent = fs.readFileSync(srcPath, 'utf8');
      const destContent = fs.readFileSync(destPath, 'utf8');

      if (srcContent === destContent) {
        console.log('[validate-data] Sync check: brief.json matches (identical content)');
      } else {
        const srcHash = crypto.createHash('md5').update(srcContent).digest('hex');
        const destHash = crypto.createHash('md5').update(destContent).digest('hex');
        if (srcHash !== destHash) {
          err('sync: brief.json mismatch between src/data/ and data/');
        } else {
          console.log('[validate-data] Sync check: brief.json matches (same MD5 hash)');
        }
      }
    } else if (srcExists || destExists) {
      console.log('[validate-data] Sync check: one of brief.json locations missing (new or removed file)');
    } else {
      console.log('[validate-data] Sync check: brief.json not found in either location');
    }
  } catch (e) {
    console.warn('[validate-data] Sync check skipped:', e.message);
  }
}

function checkDawum() {
  const file = 'src/data/dawum-surveys.json';
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) { w(`${file}: not found, source check skipped`); return; }
  const size = fs.statSync(abs).size;
  if (size > 500 * 1024) err(`${file}: ${size} bytes > 500 KB limit`);
  const data = read(file);
  if (String(data.meta?.parliament?.id) !== '0') err(`${file}: parliament id must be "0" (Bundestag)`);
  const entries = [];
  for (const inst of data.institutes || []) {
    if (inst.newest) entries.push([`${inst.name} neueste ${inst.newest.date}`, inst.newest]);
    if (inst.average) entries.push([`${inst.name} Durchschnitt`, { results: inst.average.results, sum: inst.average.sum }]);
    for (const s of inst.series || []) entries.push([`${inst.name} ${s.date}`, s]);
  }
  if (!entries.length) err(`${file}: no surveys`);
  for (const [loc, s] of entries) {
    for (const [party, v] of Object.entries(s.results || {})) {
      if (typeof v !== 'number' || Number.isNaN(v)) err(`dawum ${loc}: invalid value for ${party}`);
      else if (v > 60) err(`dawum ${loc}: ${party}=${v} % > 60 %`);
    }
    const total = typeof s.sum === 'number' ? s.sum : Object.values(s.results || {}).reduce((a, b) => a + b, 0);
    if (total < 95 || total > 105) err(`dawum ${loc}: sum ${total} % outside 95-105 %`);
  }
  console.log(`[validate-data] dawum: ${entries.length} entries checked (${Math.round(size / 1024)} KB)`);
}

checkDawum();

checkSync();

if (process.env.SKIP_SOURCE_CHECK === '1') {
  console.log('[validate-data] Quellenprüfung übersprungen (SKIP_SOURCE_CHECK=1)');
} else {
  console.log('[validate-data] Quellenprüfung gegen Quell-URLs (Cache 24h) ...');
  const { runDataVerification } = await import('./lib/data-verification.mjs');
  const sourceResult = await runDataVerification({ root });
  for (const p of sourceResult.warns) w(`source ${p.file} ${p.id}: ${p.reason}`);
  for (const p of sourceResult.fails) err(`source ${p.file} ${p.id}: ${p.reason}`);
}

console.log(`[validate-data] errors: ${errors.length}, warnings: ${warn.length}`);
for (const m of warn) console.log('  WARN:', m);
for (const m of errors) console.error('  ERROR:', m);

if (errors.length > 0) {
  console.error(`[validate-data] Failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('[validate-data] OK');
