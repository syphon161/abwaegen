import fs from 'fs';
import path from 'node:path';

const ROOT = process.cwd();
const LANDTAGS_PATH = path.join(ROOT, 'src/data/landtagswahlen.json');
const ELECTIONS_PATH = path.join(ROOT, 'src/data/elections.json');

/**
 * Derive elections.json from landtagswahlen.json
 * This replaces the wahlrecht.de-based update-elections.mjs
 */
function main() {
  const landtags = JSON.parse(fs.readFileSync(LANDTAGS_PATH, 'utf8'));
  const elections = JSON.parse(fs.readFileSync(ELECTIONS_PATH, 'utf8'));

  const today = new Date().toISOString().slice(0, 10);
  let changed = 0;

  // Build a map of upcoming state elections from landtagswahlen.json
  const upcomingByState = new Map();
  for (const l of landtags) {
    if (l.nextDate && l.nextDate >= today) {
      upcomingByState.set(l.state, {
        date: l.nextDate,
        name: l.nextName || `Landtagswahl ${l.state}`,
        status: l.nextStatus || 'Termin amtlich bekanntgegeben',
        sourceLabel: l.nextSourceLabel || l.sourceLabel || 'Landeswahlleitung',
        sourceUrl: l.nextSourceUrl || l.sourceUrl || '',
        level: `Land (${l.state})`
      });
    }
  }

  // Update existing elections.json entries for state elections
  for (const e of elections) {
    // Match by state name in the election name
    for (const [state, data] of upcomingByState) {
      if (e.name.toLowerCase().includes(state.toLowerCase()) &&
          (e.name.toLowerCase().includes('landtag') || e.name.toLowerCase().includes('bürgerschaft') || e.name.toLowerCase().includes('abgeordnetenhaus'))) {
        if (e.date !== data.date) {
          console.log(`Updating ${e.name}: ${e.date} -> ${data.date}`);
          e.date = data.date;
          changed++;
        }
        if (e.status !== data.status) {
          e.status = data.status;
          changed++;
        }
        if (e.source?.label !== data.sourceLabel) {
          e.source = { label: data.sourceLabel, url: data.sourceUrl, date: today };
          changed++;
        }
        if (e.level !== data.level) {
          e.level = data.level;
          changed++;
        }
        upcomingByState.delete(state);
        break;
      }
    }
  }

  // Add any new upcoming elections not yet in elections.json
  for (const [state, data] of upcomingByState) {
    const id = `landtag-${state.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/\s+/g,'-')}-${data.date.slice(0,4)}`;
    elections.push({
      id,
      name: data.name,
      date: data.date,
      level: data.level,
      status: data.status,
      turnout: '-',
      source: { label: data.sourceLabel, url: data.sourceUrl, date: today }
    });
    console.log(`Added new election: ${data.name} (${data.date})`);
    changed++;
  }

  // Sort: upcoming first (by date), then past (by date descending)
  elections.sort((a, b) => {
    const da = a.date || '';
    const db = b.date || '';
    const aFuture = da >= today;
    const bFuture = db >= today;
    if (aFuture && !bFuture) return -1;
    if (!aFuture && bFuture) return 1;
    if (aFuture && bFuture) return da.localeCompare(db);
    return db.localeCompare(da);
  });

  if (changed > 0) {
    fs.writeFileSync(ELECTIONS_PATH, JSON.stringify(elections, null, 2) + '\n', 'utf8');
    console.log(`Updated elections.json (${changed} changes)`);
  } else {
    console.log('elections.json already in sync');
  }
}

main();