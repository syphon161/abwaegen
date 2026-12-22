#!/usr/bin/env node
/**
 * Verifies proposed Wahlkompass positions against the page text of the party
 * programme and only writes entries whose quote is found verbatim on the
 * stated page. Everything else stays "keine_aussage".
 *
 * Usage:
 *   node scripts/verify-compass-positions.mjs \
 *     --party fdp \
 *     --pages data/programme/fdp-2025-pages.json \
 *     --proposals data/programme/fdp-proposals.json \
 *     --source-url https://www.fdp.de/...pdf \
 *     --source-label "Wahlprogramm 2025 der FDP" \
 *     --source-date 2026-12-22 \
 *     [--write]
 *
 * The pages file is a JSON array of per-page text (index 0 = page 1).
 * The proposals file maps question ids to { stance, rationale, quote, page }.
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
function arg(name) {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : undefined;
}
const partyId = arg('party');
const pagesFile = arg('pages');
const proposalsFile = arg('proposals');
const sourceUrl = arg('source-url');
const sourceLabel = arg('source-label');
const sourceDate = arg('source-date');
const write = args.includes('--write');

if (!partyId || !pagesFile || !proposalsFile || !sourceUrl || !sourceLabel || !sourceDate) {
  console.error('Missing argument. See header of this file.');
  process.exit(1);
}

const STANCES = new Set(['zustimmung', 'eher_zustimmung', 'differenziert', 'eher_ablehnung', 'ablehnung']);
const LABELS = {
  zustimmung: 'Zustimmung',
  eher_zustimmung: 'Eher Zustimmung',
  differenziert: 'Differenziert/neutral',
  eher_ablehnung: 'Eher Ablehnung',
  ablehnung: 'Ablehnung'
};

const normalize = (s) => String(s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
const pages = JSON.parse(fs.readFileSync(pagesFile, 'utf8')).map(normalize);
const proposals = JSON.parse(fs.readFileSync(proposalsFile, 'utf8'));
const compassPath = path.join('src', 'data', 'compass.json');
const mirrorPath = path.join('data', 'compass.json');
const compass = JSON.parse(fs.readFileSync(compassPath, 'utf8'));
const party = (compass.parties || []).find((p) => p.id === partyId);
if (!party) {
  console.error(`Party "${partyId}" not found in ${compassPath}`);
  process.exit(1);
}
const questions = new Map((compass.questions || []).map((q) => [q.id, q]));

let verified = 0;
let rejected = 0;
for (const [qid, p] of Object.entries(proposals)) {
  const fail = (reason) => {
    rejected++;
    console.log(`REJECTED ${qid}: ${reason}`);
  };
  if (!questions.has(qid)) { fail('unknown question id'); continue; }
  if (!STANCES.has(p.stance)) { fail(`invalid stance "${p.stance}"`); continue; }
  const page = Number(p.page);
  if (!Number.isInteger(page) || page < 1 || page > pages.length) { fail(`page ${p.page} out of range 1..${pages.length}`); continue; }
  const quote = normalize(p.quote);
  if (!quote) { fail('empty quote'); continue; }
  if (quote.split(' ').length > 25) { fail(`quote has ${quote.split(' ').length} words (max 25)`); continue; }
  if (!pages[page - 1].includes(quote)) { fail(`quote not found on page ${page}`); continue; }
  if (!String(p.rationale || '').trim()) { fail('missing rationale'); continue; }
  if (!party.positions[qid]) party.positions[qid] = {};
  Object.assign(party.positions[qid], {
    stance: p.stance,
    label: LABELS[p.stance],
    rationale: String(p.rationale).trim(),
    sourceLabel,
    sourceUrl,
    sourcePage: page,
    sourceDate,
    topic: questions.get(qid).topic
  });
  verified++;
  console.log(`OK        ${qid}: ${p.stance} (S. ${page})`);
}

console.log(`\nverified: ${verified}, rejected: ${rejected}, untouched: ${Object.keys(proposals).length - verified - rejected}`);
if (write) {
  if (verified > 0) {
    const json = JSON.stringify(compass, null, 2) + '\n';
    fs.writeFileSync(compassPath, json);
    fs.writeFileSync(mirrorPath, json);
    console.log(`wrote ${compassPath} and ${mirrorPath}`);
  } else {
    console.log('nothing verified - files unchanged');
  }
} else {
  console.log('dry run (pass --write to persist)');
}
