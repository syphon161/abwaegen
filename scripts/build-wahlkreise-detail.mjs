import fs from 'fs';

const raw = fs.readFileSync('data/btw25_kerg2.csv', 'utf8').replace(/^\uFEFF/, '');
const lines = raw.split(/\r?\n/).filter(Boolean);
const headerIdx = lines.findIndex(l => l.startsWith('Wahlart;Wahltag;'));
if (headerIdx < 0) throw new Error('header not found');
const header = lines[headerIdx].split(';');
const idx = Object.fromEntries(header.map((h,i)=>[h,i]));

const byNr = new Map();
function get(nr, name, landNr){
  if(!byNr.has(nr)) byNr.set(nr, { nr, name, landNr, turnoutPct:null, turnoutCount:null, eligible:null, valid1:null, valid2:null, erst:[], zweit:[], electedPartyRaw:'' });
  return byNr.get(nr);
}

function num(v){ if(v===undefined||v===null||v==='') return null; const n=Number(String(v).replace(/\./g,'').replace(',','.')); return Number.isFinite(n)?n:null; }
function pct(v){ if(v===undefined||v===null||v==='') return null; const n=Number(String(v).replace(',','.')); return Number.isFinite(n)?n:null; }
function normGew(v){ const s=String(v||'').trim(); return (!s || s==='-' || s==='–' || s==='—') ? '' : s; }
const nameMap = {
  'GRÜNE':'Bündnis 90/Die Grünen',
  'GR�NE':'Bündnis 90/Die Grünen',
  'Die Linke':'Die Linke',
  'CSU':'CSU',
  'CDU':'CDU',
  'SPD':'SPD',
  'AfD':'AfD',
  'FDP':'FDP',
  'SSW':'SSW',
  'FREIE WÄHLER':'FREIE WÄHLER',
  'FREIE W�HLER':'FREIE WÄHLER',
  'dieBasis':'dieBasis',
  'Die PARTEI':'Die PARTEI',
  'Tierschutzpartei':'Tierschutzpartei',
  'Volt':'Volt',
  'ÖDP':'ÖDP',
  '�DP':'ÖDP',
  'MLPD':'MLPD',
  'Bündnis Deutschland':'BÜNDNIS DEUTSCHLAND',
  'B�ndnis Deutschland':'BÜNDNIS DEUTSCHLAND',
  'BÜNDNIS DEUTSCHLAND':'BÜNDNIS DEUTSCHLAND',
  'BSW':'BSW',
  'BP':'BP',
  'PdH':'PdH',
  'MERA25':'MERA25',
  'WerteUnion':'WerteUnion'
};
function normParty(name){
  const s=String(name||'').trim();
  return nameMap[s] || s;
}

for(let i=headerIdx+1;i<lines.length;i++){
  const cols = lines[i].split(';');
  if(cols[idx['Gebietsart']] !== 'Wahlkreis') continue;
  const nr = (cols[idx['Gebietsnummer']]||'').trim().padStart(3,'0');
  if(!/^[0-9]{3}$/.test(nr) || nr==='000' || nr==='999') continue;
  const name = (cols[idx['Gebietsname']] || '').trim();
  const landNr = (cols[idx['UegGebietsnummer']] || '').trim();
  const rec = get(nr,name,landNr);
  const gArt = cols[idx['Gruppenart']];
  const gName = (cols[idx['Gruppenname']] || '').trim();
  const stimme = (cols[idx['Stimme']] || '').trim();
  const anzahl = num(cols[idx['Anzahl']]);
  const prozent = pct(cols[idx['Prozent']]);
  const gew = normGew(cols[idx['Gewählt']] || '');

  if(gArt === 'System-Gruppe' && gName === 'Wahlberechtigte') { rec.eligible = anzahl; }
  if(gArt === 'System-Gruppe' && (gName === 'Wählende' || gName === 'Waehlende' || gName === 'W�hlende')) { rec.turnoutCount = anzahl; rec.turnoutPct = prozent; }
  if(gArt === 'System-Gruppe' && (gName === 'Gültige' || gName === 'Gueltige' || gName === 'G�ltige')) { if(stimme==='1') rec.valid1 = anzahl; if(stimme==='2') rec.valid2 = anzahl; }

  if((gArt === 'Partei' || gArt === 'Einzelbewerber/Wählergruppe' || gArt === 'Einzelbewerber/Waehlergruppe' || gArt === 'Wählergruppe' || gArt === 'Waehlergruppe' || gArt === 'Einzelbewerber') && gName) {
    const party = normParty(gName);
    if(stimme === '2') rec.zweit.push({ party, votes: anzahl, pct: prozent });
    if(stimme === '1') {
      rec.erst.push({ party, votes: anzahl, pct: prozent });
      if (gew) rec.electedPartyRaw = gew;
    }
  }
}

const landNames = {"01":"Schleswig-Holstein","02":"Hamburg","03":"Niedersachsen","04":"Bremen","05":"Nordrhein-Westfalen","06":"Hessen","07":"Rheinland-Pfalz","08":"Baden-Württemberg","09":"Bayern","10":"Saarland","11":"Berlin","12":"Brandenburg","13":"Mecklenburg-Vorpommern","14":"Sachsen","15":"Sachsen-Anhalt","16":"Thüringen"};

const out = [...byNr.values()]
  .filter(r => Number(r.nr) >= 1 && Number(r.nr) <= 299)
  .sort((a,b)=>Number(a.nr)-Number(b.nr))
  .map(r => {
    const erstSorted = [...r.erst].filter(x=>x.votes!=null).sort((a,b)=>(b.votes||0)-(a.votes||0));
    const leader = erstSorted[0] || null;
    const electedParty = normParty(r.electedPartyRaw);
    const hasMandate = !!electedParty;
    // winner is mandate winner if assigned, else "Kein Wahlkreismandat (Zweitstimmendeckung)"
    const winner = hasMandate ? electedParty : (leader ? 'Kein Wahlkreismandat (Zweitstimmendeckung)' : 'offen');
    const zweitTop = r.zweit
      .filter(x => (x.pct||0) > 0 || (x.votes||0) > 0)
      .sort((a,b)=>(b.pct||0)-(a.pct||0))
      .map(x => ({ party: x.party, pct: +(x.pct||0).toFixed(1) }));
    return {
      nr: r.nr,
      name: r.name,
      state: landNames[r.landNr] || r.landNr,
      turnoutPct: r.turnoutPct!=null ? +r.turnoutPct.toFixed(1) : null,
      eligible: r.eligible,
      winner,
      winnerHasMandate: hasMandate,
      erstLeader: leader ? { party: leader.party, pct: leader.pct!=null ? +leader.pct.toFixed(1) : null, votes: leader.votes } : null,
      zweit: zweitTop,
      source: { label: 'Bundeswahlleiterin, Bundestagswahl 2025 – Endergebnis (kerg2.csv)', url: 'https://bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata/btw25/csv/kerg2.csv', date: '2025-03-14' },
      sourcePage: `https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/bund-99/land-${Number(r.landNr)}/wahlkreis-${Number(r.nr)}.html`
    };
  });

fs.mkdirSync('src/data', {recursive:true});
fs.writeFileSync('data/btw2025-wahlkreise-detail.json', JSON.stringify(out, null, 2), 'utf8');
fs.writeFileSync('src/data/btw2025-wahlkreise-detail.json', JSON.stringify(out, null, 2), 'utf8');
console.log('ok', out.length, 'no-mandate', out.filter(x=>!x.winnerHasMandate).length);
console.log(JSON.stringify(out.find(x=>x.nr==='002')));
