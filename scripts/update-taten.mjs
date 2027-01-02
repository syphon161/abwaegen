import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const LEGISLATURE = 161; // Bundestag 2025-2029 (21. WP)
const OUT = path.join(ROOT, 'data/taten/bundestag-21-abstimmungen.json');
const OUT_SRC = path.join(ROOT, 'src/data/taten/bundestag-21-abstimmungen.json');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'accept': 'application/json', 'user-agent': 'abwaegen-data/1.0' } });
    if (res.status === 429) {
      const wait = 1500 * (i + 1);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return res.json();
  }
  throw new Error(`HTTP 429 ${url}`);
}

function normFraction(label='') {
  const l = String(label);
  if (/CDU|CSU|Union/i.test(l)) return 'CDU/CSU';
  if (/SPD/i.test(l)) return 'SPD';
  if (/GRÜN|GRUEN/i.test(l)) return 'Bündnis 90/Die Grünen';
  if (/FDP/i.test(l)) return 'FDP';
  if (/Linke/i.test(l)) return 'Die Linke';
  if (/AfD|Alternative/i.test(l)) return 'AfD';
  if (/BSW|Wagenknecht/i.test(l)) return 'BSW';
  if (/fraktionslos/i.test(l)) return 'Fraktionslos';
  return l.replace(/\s*\(Bundestag.*\)\s*/,'').trim() || 'Unbekannt';
}

async function fetchAllPolls() {
  const polls = [];
  let start = 0;
  const page = 100;
  while (true) {
    const url = `https://www.abgeordnetenwatch.de/api/v2/polls?field_legislature=${LEGISLATURE}&range_start=${start}&range_end=${page}&sort_by=field_poll_date&sort_direction=desc`;
    const j = await fetchJson(url);
    const data = j.data || [];
    polls.push(...data);
    const total = j.meta?.result?.total ?? polls.length;
    start += data.length;
    if (!data.length || start >= total) break;
    await sleep(150);
  }
  return polls;
}

async function fetchVotesForPoll(pollId) {
  const url = `https://www.abgeordnetenwatch.de/api/v2/votes?poll=${pollId}&range_end=999`;
  const j = await fetchJson(url);
  return j.data || [];
}

function aggregateVotes(votes) {
  const by = {};
  for (const v of votes) {
    const frac = normFraction(v.fraction?.label || v.mandate?.label || '');
    if (!by[frac]) by[frac] = { yes:0, no:0, abstain:0, no_show:0, other:0 };
    const k = v.vote === 'yes' ? 'yes' : v.vote === 'no' ? 'no' : v.vote === 'abstain' ? 'abstain' : v.vote === 'no_show' ? 'no_show' : 'other';
    by[frac][k] += 1;
  }
  // majority vote per fraction
  return Object.entries(by).map(([fraction, counts]) => {
    const entries = Object.entries(counts);
    entries.sort((a,b)=>b[1]-a[1]);
    const top = entries[0];
    const second = entries[1];
    // A tie is not a majority (e.g. one independent yes and one no).
    const majority = !top || top[1] === 0 ? 'other' : (second && second[1] === top[1] ? 'other' : top[0]);
    return { fraction, majority, counts };
  }).sort((a,b)=>a.fraction.localeCompare(b.fraction,'de'));
}

function totalFromVotes(votes) {
  const out = { yes:0,no:0,abstain:0,no_show:0,other:0 };
  for (const v of votes) {
    const k = v.vote === 'yes' ? 'yes' : v.vote === 'no' ? 'no' : v.vote === 'abstain' ? 'abstain' : v.vote === 'no_show' ? 'no_show' : 'other';
    out[k] += 1;
  }
  return out;
}

async function main() {
  console.log('[taten] fetch polls...');
  const polls = await fetchAllPolls();
  console.log('[taten] polls:', polls.length);
  let existingItems = [];
  try { existingItems = JSON.parse(fs.readFileSync(OUT,'utf8')).items || []; } catch {}
  const byId = new Map(existingItems.map(it => [it.id, it]));
  const items = [];
  let i = 0;
  for (const p of polls) {
    i++;
    const sourceUrl = (p.abgeordnetenwatch_url || p.api_url || '').replace('https://api.abgeordnetenwatch.de/bundestag/', 'https://www.abgeordnetenwatch.de/bundestag/');
    if (!sourceUrl) continue; // rule: no source URL => discard
    const id = `aw-poll-${p.id}`;
    if (byId.has(id)) { items.push(byId.get(id)); continue; }
    try {
      const votes = await fetchVotesForPoll(p.id);
      const factions = aggregateVotes(votes);
      const totals = totalFromVotes(votes);
      let result = p.field_accepted === true ? 'angenommen' : p.field_accepted === false ? 'abgelehnt' : 'nicht angegeben';
      // Guard against wrong API flags: the vote counts are authoritative.
      if (result === 'angenommen' && totals.yes < totals.no) result = 'abgelehnt';
      if (result === 'abgelehnt' && totals.yes > totals.no) result = 'angenommen';
      items.push({
        id,
        legislature: '21. Deutscher Bundestag (2025-2029)',
        legislatureId: LEGISLATURE,
        title: p.label || 'Abstimmung',
        date: p.field_poll_date || null,
        result,
        totals,
        factions,
        source: {
          label: 'abgeordnetenwatch.de (Abstimmung)',
          url: sourceUrl,
          date: p.field_poll_date || null,
        },
        apiSource: {
          label: 'abgeordnetenwatch.de API v2',
          url: p.api_url || `https://www.abgeordnetenwatch.de/api/v2/polls/${p.id}`,
        }
      });
      if (i % 10 === 0) console.log(`[taten] ${i}/${polls.length}`);
      await sleep(250);
    } catch (e) {
      console.warn('[taten] skip poll', p.id, e?.message || e);
    }
  }

  const out = {
    meta: {
      generatedAt: new Date().toISOString(),
      legislature: '21. Deutscher Bundestag (2025-2029)',
      legislatureId: LEGISLATURE,
      source: 'abgeordnetenwatch.de API v2 (offene API) + verlinkte Abstimmungsseiten',
      license: 'abgeordnetenwatch API: CC0 1.0 (siehe API-Meta)',
      count: items.length
    },
    items
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_SRC), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf8');
  fs.writeFileSync(OUT_SRC, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('[taten] wrote', items.length, 'items');
}

main().catch((e)=>{ console.error(e); process.exit(1); });
