import fs from 'fs';

const WAHLRECHT_URL = 'https://www.wahlrecht.de/termine.htm';

function decode(s='') {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&uuml;/g, 'ü').replace(/&Uuml;/g, 'Ü')
    .replace(/&ouml;/g, 'ö').replace(/&Ouml;/g, 'Ö')
    .replace(/&auml;/g, 'ä').replace(/&Auml;/g, 'Ä')
    .replace(/&szlig;/g, 'ß')
    .replace(/&#9658;|&#x25BA;|►/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseGermanDate(s) {
  const m = s.match(/(\d{1,2})\.\s*(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*(\d{4})/i);
  if (!m) return null;
  const months = {januar:'01',februar:'02','märz':'03',maerz:'03',april:'04',mai:'05',juni:'06',juli:'07',august:'08',september:'09',oktober:'10',november:'11',dezember:'12'};
  const day = String(m[1]).padStart(2,'0');
  const mon = months[m[2].toLowerCase()];
  const year = m[3];
  if (!mon) return null;
  return `${year}-${mon}-${day}`;
}

function normalizeName(s='') {
  return s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
}

async function main() {
  const res = await fetch(WAHLRECHT_URL, { headers: { 'accept': 'text/html,*/*' } });
  if (!res.ok) throw new Error(`wahlrecht.de fetch failed: ${res.status}`);
  const html = await res.text();

  // Extract rows from the main table (simple heuristic).
  const rows = [];
  const trMatches = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  for (const tr of trMatches) {
    const cells = [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m => decode(m[1]));
    if (cells.length < 3) continue;
    const joined = cells.join(' | ');
    const date = parseGermanDate(joined);
    if (!date) continue;
    rows.push({ date, cells, joined });
  }

  console.log(`Parsed ${rows.length} dated rows from wahlrecht.de`);

  // Update elections.json (only entries that clearly match by name keywords/state)
  const electionsPath = 'src/data/elections.json';
  const elections = JSON.parse(fs.readFileSync(electionsPath, 'utf8'));
  let electionsChanged = 0;
  for (const e of elections) {
    const name = normalizeName(e.name || '');
    const row = rows.find(r => {
      const j = normalizeName(r.joined);
      // match by state/known keywords
      if (name.includes('saarland') && j.includes('saarland') && j.includes('landtag')) return true;
      if (name.includes('schleswig holstein') && j.includes('schleswig holstein') && j.includes('landtag')) return true;
      if (name.includes('nordrhein westfalen') && j.includes('nordrhein westfalen') && j.includes('landtag')) return true;
      if (name.includes('bremen') && j.includes('bremen') && j.includes('buergerschaft')) return true;
      if (name.includes('niedersachsen') && j.includes('niedersachsen') && j.includes('landtag')) return true;
      if (name.includes('bundesversammlung') && j.includes('bundesversammlung')) return true;
      return false;
    });
    if (row && e.date !== row.date) {
      console.log(`elections: ${e.name}: ${e.date} -> ${row.date}`);
      e.date = row.date;
      e.notes = (e.notes || '') + '';
      electionsChanged++;
    }
  }
  if (electionsChanged) fs.writeFileSync(electionsPath, JSON.stringify(elections, null, 2) + '\n', 'utf8');

  // Update landtagswahlen.json by state name
  const landtagsPath = 'src/data/landtagswahlen.json';
  const landtags = JSON.parse(fs.readFileSync(landtagsPath, 'utf8'));
  let landtagsChanged = 0;
  for (const l of landtags) {
    const state = normalizeName(l.state || '');
    const row = rows.find(r => {
      const j = normalizeName(r.joined);
      if (!j.includes('landtag') && !(state.includes('bremen') && j.includes('buergerschaft'))) return false;
      // map state names
      if (state.includes('baden wurttemberg') && j.includes('baden wurttemberg')) return true;
      if (state === 'bayern' && j.includes('bayern') && j.includes('landtag')) return true;
      if (state === 'berlin' && j.includes('berlin') && j.includes('abgeordnetenhaus')) return true;
      if (state === 'brandenburg' && j.includes('brandenburg') && j.includes('landtag')) return true;
      if (state === 'bremen' && j.includes('bremen') && j.includes('buergerschaft')) return true;
      if (state === 'hamburg' && j.includes('hamburg') && j.includes('buergerschaft')) return true;
      if (state === 'hessen' && j.includes('hessen') && j.includes('landtag')) return true;
      if (state.includes('mecklenburg') && j.includes('mecklenburg vorpommern') && j.includes('landtag')) return true;
      if (state === 'niedersachsen' && j.includes('niedersachsen') && j.includes('landtag')) return true;
      if (state.includes('nordrhein') && j.includes('nordrhein westfalen') && j.includes('landtag')) return true;
      if (state.includes('rheinland pfalz') && j.includes('rheinland pfalz') && j.includes('landtag')) return true;
      if (state === 'saarland' && j.includes('saarland') && j.includes('landtag')) return true;
      if (state.includes('sachsen anhalt') && j.includes('sachsen anhalt') && j.includes('landtag')) return true;
      if (state === 'sachsen' && j.includes(' sachsen ') && !j.includes('sachsen anhalt') && j.includes('landtag')) return true;
      if (state.includes('schleswig holstein') && j.includes('schleswig holstein') && j.includes('landtag')) return true;
      if (state.includes('thuringen') || state.includes('thueringen') ? (j.includes('thueringen') && j.includes('landtag')) : false) return true;
      return false;
    });
    if (row) {
      // Only update if the row is for a future/relevant scheduled election or same election; be conservative.
      // If we find a date, update date+status when date differs.
      if (l.date !== row.date) {
        console.log(`landtags: ${l.state}: ${l.date} -> ${row.date}`);
        l.date = row.date;
        // keep status but mark as scheduled if in future
        const today = new Date().toISOString().slice(0,10);
        if (row.date >= today && /Ergebnis|Amtlich/i.test(l.status || '')) {
          l.status = 'Termin laut Wahlrecht.de';
        }
        landtagsChanged++;
      }
    }
  }
  if (landtagsChanged) fs.writeFileSync(landtagsPath, JSON.stringify(landtags, null, 2) + '\n', 'utf8');

  console.log(`Done. elections changed: ${electionsChanged}, landtags changed: ${landtagsChanged}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
