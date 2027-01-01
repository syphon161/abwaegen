import fs from 'fs';
import path from 'path';
import { briefDetailPath } from '../src/lib/brief-view.mjs';

const root = process.cwd();
// Zielverzeichnis: standardmäßig dist/ (Produktionsbuild).
// Für den Dev-Server schreibt `npm run dev` den Index vorab nach public/,
// damit die Suche auch unter `astro dev` funktioniert.
const outArgIndex = process.argv.indexOf('--out');
const outDir = outArgIndex !== -1 && process.argv[outArgIndex + 1]
  ? path.resolve(root, process.argv[outArgIndex + 1])
  : path.join(root, 'dist');

const langs = ['de','en','fr','tr','es','it','pl','pt'];
const sectionPath = {
  brief:      {de:'/brief/',      en:'/en/brief/',      fr:'/fr/brief/',      tr:'/tr/brief/',      es:'/es/brief/',      it:'/it/brief/',      pl:'/pl/brief/',      pt:'/pt/brief/'},
  parties:    {de:'/parteien/',   en:'/en/parties/',    fr:'/fr/parties/',    tr:'/tr/parties/',    es:'/es/parties/',    it:'/it/parties/',    pl:'/pl/parties/',    pt:'/pt/parties/'},
  arguments:  {de:'/argumente/',  en:'/en/arguments/',  fr:'/fr/arguments/',  tr:'/tr/arguments/',  es:'/es/arguments/',  it:'/it/arguments/',  pl:'/pl/arguments/',  pt:'/pt/arguments/'},
  elections:  {de:'/wahlen/',     en:'/en/elections/',  fr:'/fr/elections/',  tr:'/tr/elections/',  es:'/es/elections/',  it:'/it/elections/',  pl:'/pl/elections/',  pt:'/pt/elections/'},
};
const kindLabel = {
  brief:     {de:'Brief',en:'Brief',fr:'Brief',tr:'Özet',es:'Brief',it:'Brief',pl:'Brief',pt:'Brief'},
  party:     {de:'Partei',en:'Party',fr:'Parti',tr:'Parti',es:'Partido',it:'Partito',pl:'Partia',pt:'Partido'},
  argument:  {de:'Argument',en:'Argument',fr:'Argument',tr:'Argüman',es:'Argumento',it:'Argomento',pl:'Argument',pt:'Argumento'},
  election:  {de:'Wahl',en:'Election',fr:'Élection',tr:'Seçim',es:'Elección',it:'Elezione',pl:'Wybory',pt:'Eleição'},
};

function readJson(rel){ return JSON.parse(fs.readFileSync(path.join(root,rel),'utf8')); }
function norm(s){ return String(s ?? '').replace(/\s+/g,' ').trim(); }
function clip(s,n=160){ s=norm(s); return s.length>n ? s.slice(0,n-1).trimEnd()+'…' : s; }
function parseFrontmatter(md){
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!mm) continue;
    let v = mm[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1,-1);
    out[mm[1]] = v;
  }
  return out;
}

const entries = [];

// Brief
const briefJson = path.join(root, 'src/data/brief.json');
if (fs.existsSync(briefJson)) {
  const items = readJson('src/data/brief.json');
  const list = Array.isArray(items) ? items : (items.items || []);
  for (const item of list) {
    const title = norm(item.title || item.id || '');
    const desc = clip(item.summary || item.why || '');
    const date = norm(item.date || '');
    const tags = Array.isArray(item.tags) ? item.tags.join(' ') : norm(item.tags || '');
    // Jeder Eintrag besitzt eine deutsche Detailseite. Sie ist für alle
    // Sprachindizes das passende Ziel, solange es keine übersetzten Detailseiten gibt.
    const hasDetail = Boolean(item.id) && /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || ''));
    const detailUrl = hasDetail ? briefDetailPath(item.date, item.id) : '';
    for (const lang of langs) {
      entries.push({
        t: title,
        d: desc || date,
        u: detailUrl || sectionPath.brief[lang],
        k: 'brief',
        kl: kindLabel.brief[lang],
        l: lang,
        x: norm([title, desc, date, tags].join(' ')).toLowerCase()
      });
    }
  }
} else {
  const briefDir = path.join(root, 'src/content/brief');
  if (fs.existsSync(briefDir)) {
    for (const file of fs.readdirSync(briefDir).filter(f=>f.endsWith('.md')).sort().reverse()) {
      const md = fs.readFileSync(path.join(briefDir, file), 'utf8');
      const fm = parseFrontmatter(md);
      const title = norm(fm.title || file.replace(/\.md$/,''));
      const desc = clip(fm.summary || fm.description || '');
      const date = norm(fm.date || '');
      const tags = norm(fm.tags || '');
      for (const lang of langs) {
        entries.push({
          t: title,
          d: desc || date,
          u: sectionPath.brief[lang],
          k: 'brief',
          kl: kindLabel.brief[lang],
          l: lang,
          x: norm([title, desc, date, tags].join(' ')).toLowerCase()
        });
      }
    }
  }
}

// Parties
for (const p of readJson('src/data/parties.json')) {
  const name = norm(p.name);
  const short = norm(p.short || '');
  const overview = clip(p.overview || '');
  for (const lang of langs) {
    const base = sectionPath.parties[lang] || '/parteien/';
    entries.push({
      t: short ? `${name} (${short})` : name,
      d: overview,
      u: base,
      k: 'party',
      kl: kindLabel.party[lang],
      l: lang,
      x: norm([name, short, overview].join(' ')).toLowerCase()
    });
    // Einzelnes Parteiprofil: Detailseiten gibt es nur auf Deutsch,
    // daher verlinken alle Sprachen auf die deutsche Profilroute.
    const slug = norm(p.id || p.slug || '').toLowerCase();
    if (slug) {
      const detailUrl = `/parteien/${slug}/`;
      entries.push({
        t: short ? `${short}: Profil` : `${name}: Profil`,
        d: overview || (lang==='de' ? `Profil, Programm und Bilanz von ${name}.` : `Profile and program overview for ${name}.`),
        u: detailUrl,
        k: 'party',
        kl: kindLabel.party[lang],
        l: lang,
        x: norm([name, short, overview, 'profil programm bilanz partei party'].join(' ')).toLowerCase()
      });
    }
  }
}

// Arguments (Themen-Datensatz: gleiche 10 Themen für alle Sprachversionen)
const argumentThemen = readJson('src/data/argument-themen.json');
for (const topic of (argumentThemen.topics || [])) {
  const title = norm(topic.question || topic.topic);
  const context = clip(topic.lead || '');
  const searchText = norm([
    topic.topic,
    topic.question,
    topic.lead,
    topic.area,
    ...(topic.pro || []).map((p) => p.claim),
    ...(topic.contra || []).map((c) => c.claim),
  ].join(' '));
  for (const lang of langs) {
    // Deutsche Themen besitzen eigene Detailseiten; die fremdsprachigen
    // Arguments-Seiten stellen alle Themen auf einer Seite dar.
    const url = lang === 'de' && topic.slug
      ? `/argumente/${topic.slug}/`
      : sectionPath.arguments[lang];
    entries.push({
      t: title,
      d: context,
      u: url,
      k: 'argument',
      kl: kindLabel.argument[lang],
      l: lang,
      x: searchText.toLowerCase()
    });
  }
}

// Elections
for (const e of readJson('src/data/elections.json')) {
  const name = norm(e.name);
  const notes = clip([e.level, e.date, e.notes].filter(Boolean).join(' · '));
  for (const lang of langs) {
    entries.push({
      t: name,
      d: notes,
      u: sectionPath.elections[lang],
      k: 'election',
      kl: kindLabel.election[lang],
      l: lang,
      x: norm([name, notes, e.level, e.status].join(' ')).toLowerCase()
    });
  }
}

// Static pages (DE canonical pages)
const staticPages = [
  { t:'Swiper', d:'Echte Abstimmungen als Karten: zustimmen, ablehnen oder überspringen.', u:'/swiper/', k:'page', kl:'Swiper', l:'de', x:'swiper abstimmung abstimmungen karten fraktion zustimmen ablehnen' },
  { t:'Aussagen', d:'Behauptungen im Wortlaut lesen und mit Quellen einordnen.', u:'/aussagen/', k:'page', kl:'Aussagen', l:'de', x:'aussagen behauptungen zitate faktencheck quellen kontext' },
  { t:'Versprechen', d:'Wahlversprechen und ihr Status mit Fundstelle und Datum.', u:'/versprechen/', k:'page', kl:'Versprechen', l:'de', x:'versprechen wahlversprechen status koalitionsvertrag umgesetzt' },
  { t:'Vergleich', d:'Parteipositionen im gleichen Raster vergleichen.', u:'/vergleich/', k:'page', kl:'Vergleich', l:'de', x:'vergleich parteien positionen raster themen' },
  { t:'Politik-Check', d:'Eigene Position mit Parteien vergleichen - lokal, ohne Konto.', u:'/politik-check/', k:'page', kl:'Politik-Check', l:'de', x:'politik check position parteien quiz lokal' },
];
entries.push(...staticPages);

// de-dup
const seen = new Set();
const deduped = [];
for (const e of entries) {
  const key = e.l + '|' + e.k + '|' + e.u + '|' + e.t;
  if (seen.has(key)) continue;
  seen.add(key);
  deduped.push(e);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'search-index.json'), JSON.stringify(deduped), 'utf8');
console.log(`search-index: ${deduped.length} entries`);
