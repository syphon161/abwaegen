#!/usr/bin/env node
/**
 * Fetches Bundestag survey data from the DAWUM API (https://api.dawum.de/)
 * and stores a compact static snapshot for the /umfragen page.
 *
 * This runs in the scheduled update job (see .github/workflows/update-brief.yml),
 * never at page load and never during the site build.
 *
 * API structure (https://api.dawum.de/):
 *   Parliaments: { "<id>": { Shortcut, Name, Election } }
 *   Institutes:  { "<id>": { Name } }
 *   Parties:     { "<id>": { Shortcut, Name } }
 *   Surveys:     { "<survey id>": { Date, Survey_Period: { Date_Start, Date_End },
 *                                   Surveyed_Persons, Parliament_ID, Institute_ID,
 *                                   Tasker_ID, Method_ID, Results: { "<party id>": pct } } }
 *
 * Mapping is ID-based only: Parliament_ID "0" is the Bundestag, the party and
 * institute IDs below come from the API tables. Names are never used for matching.
 *
 * Output: src/data/dawum-surveys.json (authoritative) + data/dawum-surveys.json
 */

import fs from 'node:fs';
import path from 'node:path';

const API_URL = 'https://api.dawum.de/';
const BUNDESTAG_PARLIAMENT_ID = '0';
const TWELVE_MONTHS_MS = 365 * 24 * 60 * 60 * 1000;
const FOUR_WEEKS_MS = 28 * 24 * 60 * 60 * 1000;
const MAX_BYTES = 500 * 1024;

// DAWUM party ID -> Abwägen party ID (IDs verified against the API's Parties table).
const PARTY_IDS = {
  '1': 'cdu-csu',
  '2': 'spd',
  '4': 'gruene',
  '7': 'afd',
  '3': 'fdp',
  '5': 'linke',
  '23': 'bsw'
};
const SONSTIGE_DAWUM_ID = '0';
const DISPLAY_PARTIES = [
  { id: 'cdu-csu', name: 'CDU/CSU', dawumId: '1' },
  { id: 'spd', name: 'SPD', dawumId: '2' },
  { id: 'gruene', name: 'Grüne', dawumId: '4' },
  { id: 'afd', name: 'AfD', dawumId: '7' },
  { id: 'fdp', name: 'FDP', dawumId: '3' },
  { id: 'linke', name: 'Linke', dawumId: '5' },
  { id: 'bsw', name: 'BSW', dawumId: '23' }
];

const round1 = (n) => Math.round(n * 10) / 10;
const sum = (values) => round1(values.reduce((a, b) => a + b, 0));

function mapResults(results) {
  const mapped = {};
  for (const [dawumId, value] of Object.entries(results || {})) {
    const id = PARTY_IDS[dawumId];
    if (id && typeof value === 'number') mapped[id] = round1(value);
  }
  const sonstige = results?.[SONSTIGE_DAWUM_ID];
  if (typeof sonstige === 'number') mapped.sonstige = round1(sonstige);
  return mapped;
}

function compactSurvey(survey) {
  return {
    date: survey.Date,
    periodStart: survey.Survey_Period?.Date_Start || null,
    periodEnd: survey.Survey_Period?.Date_End || null,
    results: mapResults(survey.Results),
    // Full API sum across all parties, used by the validation tests.
    sum: sum(Object.values(survey.Results || {}).filter((v) => typeof v === 'number'))
  };
}

async function fetchDawum() {
  const res = await fetch(API_URL, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; Abwaegen/1.0; +https://abwaegen.syphon161.workers.dev)' }
  });
  if (!res.ok) throw new Error(`DAWUM API returned HTTP ${res.status}`);
  return res.json();
}

async function main() {
  const api = await fetchDawum();
  const surveys = Object.values(api.Surveys || {}).filter(
    (s) => String(s.Parliament_ID) === BUNDESTAG_PARLIAMENT_ID && s.Date && s.Institute_ID
  );
  if (!surveys.length) throw new Error('No Bundestag surveys in DAWUM response');

  surveys.sort((a, b) => String(a.Date).localeCompare(String(b.Date)));
  const newestDate = surveys[surveys.length - 1].Date;
  const windowEnd = new Date(newestDate + 'T00:00:00Z').getTime();
  const windowStart = windowEnd - TWELVE_MONTHS_MS;

  const byInstitute = new Map();
  for (const survey of surveys) {
    const t = new Date(survey.Date + 'T00:00:00Z').getTime();
    if (t < windowStart) continue;
    const id = String(survey.Institute_ID);
    if (!byInstitute.has(id)) byInstitute.set(id, []);
    byInstitute.get(id).push(survey);
  }

  const institutes = [];
  for (const [id, list] of byInstitute) {
    list.sort((a, b) => String(a.Date).localeCompare(String(b.Date)));
    const newest = list[list.length - 1];
    const newestTime = new Date(newest.Date + 'T00:00:00Z').getTime();
    const recent = list.filter((s) => new Date(s.Date + 'T00:00:00Z').getTime() >= newestTime - FOUR_WEEKS_MS);

    const averages = {};
    for (const party of DISPLAY_PARTIES) {
      const values = recent.map((s) => mapResults(s.Results)[party.id]).filter((v) => typeof v === 'number');
      if (values.length) averages[party.id] = round1(values.reduce((a, b) => a + b, 0) / values.length);
    }
    const averageSum = sum(recent.map((s) => sum(Object.values(s.Results || {}).filter((v) => typeof v === 'number'))));

    institutes.push({
      id,
      name: api.Institutes?.[id]?.Name || `Institut ${id}`,
      newest: {
        ...compactSurvey(newest),
        tasker: api.Taskers?.[String(newest.Tasker_ID)]?.Name || null,
        method: api.Methods?.[String(newest.Method_ID)]?.Name || null,
        surveyedPersons: newest.Surveyed_Persons ? Number(newest.Surveyed_Persons) : null
      },
      average: {
        from: recent[0].Date,
        to: newest.Date,
        count: recent.length,
        results: averages,
        sum: recent.length ? round1(averageSum / recent.length) : null
      },
      series: list.map(compactSurvey)
    });
  }
  institutes.sort((a, b) => b.newest.date.localeCompare(a.newest.date));

  const output = {
    meta: {
      source: 'DAWUM',
      sourceUrl: API_URL,
      license: 'ODbL-1.0',
      licenseName: 'Open Data Commons Open Database License',
      licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
      retrieved: new Date().toISOString(),
      parliament: { id: BUNDESTAG_PARLIAMENT_ID, name: 'Bundestag' },
      parties: DISPLAY_PARTIES.map(({ id, name, dawumId }) => ({ id, name, dawumId })),
      window: { start: new Date(windowStart).toISOString().slice(0, 10), end: newestDate },
      instituteCount: institutes.length,
      surveyCount: institutes.reduce((n, i) => n + i.series.length, 0)
    },
    institutes
  };

  // Prüfen, ob sich die Institutsdaten geändert haben (für Commit-Entscheidung)
  const target = path.join('src', 'data', 'dawum-surveys.json');
  let dataChanged = true;
  if (fs.existsSync(target)) {
    try {
      const existing = JSON.parse(fs.readFileSync(target, 'utf8'));
      if (JSON.stringify(existing.institutes) === JSON.stringify(output.institutes)) {
        dataChanged = false;
        console.log('[fetch-dawum] Keine neuen Umfragen. Daten unverändert.');
      }
    } catch { /* rewrite below */ }
  }
  // Zeitstempel immer auf aktuellen Abrufzeitpunkt setzen, damit der Stand auf der Seite aktuell ist
  output.meta.retrieved = new Date().toISOString();
  const finalJson = JSON.stringify(output, null, 2) + '\n';
  const finalBytes = Buffer.byteLength(finalJson);
  if (finalBytes > MAX_BYTES) throw new Error(`Output is ${finalBytes} bytes, over the ${MAX_BYTES} byte limit`);

  fs.writeFileSync(target, finalJson);
  fs.writeFileSync(path.join('data', 'dawum-surveys.json'), finalJson);
  console.log(`[fetch-dawum] ${institutes.length} Institute, ${output.meta.surveyCount} Umfragen, ${finalBytes} Bytes`);
  console.log(`[fetch-dawum] Bundestag only (Parliament_ID ${BUNDESTAG_PARLIAMENT_ID}), Stand ${newestDate}`);
}

main().catch((err) => {
  console.error('[fetch-dawum] Fehler:', err.message);
  process.exit(1);
});
