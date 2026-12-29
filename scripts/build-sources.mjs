import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const today = new Date().toISOString().slice(0,10);
const seed = JSON.parse(fs.readFileSync('scripts/source-seed.json','utf8'));
let denyDomains = new Set(['bild.de','bild.tv','m.bild.de']);
try {
  const blacklist = JSON.parse(fs.readFileSync('src/data/source-blacklist.json','utf8'));
  for (const d of (blacklist.domains||[])) denyDomains.add(String(d).toLowerCase().replace(/^www\./,''));
} catch {}
try {
  const profiles = JSON.parse(fs.readFileSync('src/data/source-profiles.json','utf8'));
  for (const p of (profiles.sources||profiles||[])) {
    if (p?.status === 'blacklist' || p?.blocked) {
      try { denyDomains.add(new URL(p.url).hostname.toLowerCase().replace(/^www\./,'')); } catch {}
    }
  }
} catch {}

function isDenied(url) {
  try {
    const h = new URL(url).hostname.toLowerCase().replace(/^www\./,'');
    return [...denyDomains].some(d => h === d || h.endsWith('.'+d));
  } catch { return true; }
}

const dataFiles = [
  'src/data/parties.json','src/data/brief.json','src/data/arguments.json','src/data/btw2025.json',
  'src/data/wahlen.json','src/data/programme.json','data/programme-zusammenfassung.json','src/data/landtagswahlen.json','src/data/elections.json',
  'src/data/compass.json','src/data/topics.json'
];

const usedIn = new Map(); // url -> Set(file)
function addUse(url, file) {
  if (!url || typeof url !== 'string') return;
  if (!/^https?:\/\//.test(url)) return;
  const clean = url.trim();
  if (!usedIn.has(clean)) usedIn.set(clean, new Set());
  usedIn.get(clean).add(file.replace(/^src\/data\//,'').replace(/^data\//,''));
}
for (const f of dataFiles) {
  try {
    const t = fs.readFileSync(path.join(ROOT,f),'utf8');
    for (const m of t.matchAll(/https?:\/\/[^\s\"'<>)\]]+/g)) addUse(m[0], f);
  } catch {}
}

function guessType(url, name='') {
  const u = url.toLowerCase();
  const n = name.toLowerCase();
  if (/bundeswahlleiter|landeswahlleiter|wahlleiter|wahlen\.|wahlergebnis|statistik|destatis|bundesamt|bundesbank|bundesanzeiger|gesetze-im-internet|bundesregierung\.de|bundesfinanzministerium|bmas\.de|bmwk\.de|bmi\.bund\.de|bmj\.de|umweltbundesamt|arbeitsagentur|bundesverfassungsgericht|verfassungsschutz|ec\.europa\.eu\/eurostat/.test(u)) return 'Amtlich';
  if (/bundestag|bundesrat|dip\.bundestag|abgeordnetenwatch|parlament/.test(u)) return 'Parlament';
  if (/spd\.de|cdu\.de|csu\.de|gruene\.de|fdp\.de|die-linke|afd\.de|bsw-vg|freie-waehler|voltdeutschland|tierschutzpartei|die-partei\.de|oedp\.de|piratenpartei|die-heimat|dkp\.de|cducsu\.de|grundsatzprogramm-cdu/.test(u)) return 'Partei';
  if (/diw\.de|ifo\.de|iwkoeln|zew\.de|rwi-essen|sachverstaendigenrat|gemeinschaftsdiagnose|bpb\.de|oecd\.org|sozialpolitik-aktuell|uni-|wissenschaft/.test(u)) return 'Wissenschaft';
  if (/tagesschau|deutschlandfunk|zdf\.de|zdfheute\.de|dw\.com|reuters|dpa\.com|correctiv|phoenix|br\.de|rbb24\.de|ndr\.de|mdr\.de|swr\.de|wdr\.de|hessenschau\.de/.test(u)) return 'Medien';
  return 'Sonstige';
}
function guessName(url) {
  try { const u = new URL(url); return u.hostname.replace(/^www\./,'') + (u.pathname !== '/' ? u.pathname.replace(/\/$/,'') : ''); } catch { return url; }
}

const byUrl = new Map();
for (const s of seed) {
  if (!s.url || isDenied(s.url)) continue;
  byUrl.set(s.url, { name: s.name, url: s.url, type: s.type || guessType(s.url,s.name), about: s.about || '', usedIn: [...(usedIn.get(s.url)||[])], curated: true });
}
for (const [url, filesSet] of usedIn.entries()) {
  if (isDenied(url)) continue;
  if (!byUrl.has(url)) {
    byUrl.set(url, { name: guessName(url), url, type: guessType(url), about: 'Automatisch aus Projektdaten erfasste Quelle.', usedIn: [...filesSet], curated: false });
  } else {
    const e = byUrl.get(url);
    e.usedIn = [...new Set([...(e.usedIn||[]), ...filesSet])];
  }
}

async function checkUrl(url) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 8000);
  try {
    let res = await fetch(url, { method:'HEAD', redirect:'follow', signal: controller.signal, headers:{'user-agent':'abwaegen-source-check/1.0'} });
    if (res.status === 405 || res.status === 403 || res.status === 400) {
      res = await fetch(url, { method:'GET', redirect:'follow', signal: controller.signal, headers:{'user-agent':'abwaegen-source-check/1.0'} });
    }
    clearTimeout(t);
    return { ok: res.status === 200, status: res.status };
  } catch (e) {
    clearTimeout(t);
    const c2 = new AbortController();
    const t2 = setTimeout(() => c2.abort(), 8000);
    try {
      const res = await fetch(url, { method:'GET', redirect:'follow', signal: c2.signal, headers:{'user-agent':'abwaegen-source-check/1.0'} });
      clearTimeout(t2);
      return { ok: res.status === 200, status: res.status };
    } catch (e2) {
      clearTimeout(t2);
      return { ok: false, status: 0, error: String(e2.message||e2).slice(0,80) };
    }
  }
}

const items = [...byUrl.values()];
const concurrency = 8;
let i = 0;
async function worker() {
  while (i < items.length) {
    const idx = i++;
    const it = items[idx];
    const r = await checkUrl(it.url);
    it.httpStatus = r.status;
    it.ok = r.ok;
    it.checkedAt = today;
    if (r.error) it.error = r.error;
    process.stdout.write((it.ok ? '.' : 'x'));
  }
}
await Promise.all(Array.from({length: concurrency}, worker));
console.log('');

const okItems = items.filter(x=>x.ok);
const broken = items.filter(x=>!x.ok);
const out = {
  meta: {
    generatedAt: today,
    method: 'Automatisch aus Projektdaten gesammelt + kuratierte hochwertige Primär-/Fachquellen. Jede URL wurde beim Generieren per HTTP geprüft; nur URLs mit Status 200 werden als verlinkbar markiert.',
    total: items.length,
    okCount: okItems.length,
    brokenCount: broken.length
  },
  items: items.sort((a,b)=> (a.type||'').localeCompare(b.type||'') || (a.name||'').localeCompare(b.name||'', 'de'))
};

fs.writeFileSync('src/data/sources.json', JSON.stringify(out,null,2)+'\n','utf8');
fs.writeFileSync('data/sources.json', JSON.stringify(out,null,2)+'\n','utf8');

const report = { generatedAt: today, okCount: okItems.length, brokenCount: broken.length, broken: broken.map(b=>({url:b.url,name:b.name,status:b.httpStatus,error:b.error||null})) };
fs.writeFileSync('data/source-check-report.json', JSON.stringify(report,null,2)+'\n','utf8');
console.log(`ok ${okItems.length} broken ${broken.length}`);
for (const b of broken.slice(0,30)) console.log('BROKEN', b.httpStatus, b.url);

