import fs from 'fs';

const FEEDS = [
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - heute im Bundestag (hib)' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/aktuellethemen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Aktuelle Themen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/pressemitteilungen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Pressemitteilungen' },
];

function decodeEntities(s='') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'")
    .replace(/&#(\d+);/g, (_,n)=>String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_,n)=>String.fromCodePoint(parseInt(n,16)))
    .replace(/<[^>]+>/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function pick(tag, xml) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeEntities(m[1]) : '';
}

function parseRss(xml) {
  const items = [];
  const parts = xml.split(/<item>/i).slice(1);
  for (const part of parts) {
    const block = part.split(/<\/item>/i)[0];
    const title = pick('title', block);
    const link = pick('link', block);
    const description = pick('description', block);
    const pubDateRaw = pick('pubDate', block) || pick('dc:date', block);
    let date = '';
    if (pubDateRaw) {
      const d = new Date(pubDateRaw);
      if (!Number.isNaN(d.getTime())) date = d.toISOString().slice(0,10);
    }
    if (!date) {
      const m = pubDateRaw.match(/(\d{4}-\d{2}-\d{2})/);
      if (m) date = m[1];
    }
    items.push({ title, link, description, date });
  }
  return items;
}

function slug(s) {
  return s.toLowerCase().replace(/https?:\/\//,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
}

function toEntry(item, feed) {
  const date = item.date || new Date().toISOString().slice(0,10);
  const id = `auto-${slug(item.link || item.title).slice(0,60)}`;
  const summary = item.description
    ? (item.description.length > 280 ? item.description.slice(0,277).trim() + '…' : item.description)
    : `Quelle: ${feed.sourceLabel}.`;
  return {
    id,
    date,
    title: item.title || 'Meldung',
    summary,
    why: 'Offizielle Parlamentsquelle. Die Originalmeldung sollte für Details und Kontext direkt geprüft werden.',
    status: 'Quellenbasiert',
    lastChecked: date,
    sources: [
      { label: feed.sourceLabel, url: item.link, date }
    ],
    tags: [feed.tag, 'Automatisch'],
    auto: true
  };
}

async function fetchFeed(feed) {
  const res = await fetch(feed.url, { headers: { 'accept': 'application/rss+xml, application/xml, text/xml, */*' } });
  if (!res.ok) throw new Error(`Feed ${feed.url} failed: ${res.status}`);
  const xml = await res.text();
  return parseRss(xml).map((item) => toEntry(item, feed)).filter((e) => e.sources[0]?.url && e.title);
}

const existing = JSON.parse(fs.readFileSync('src/data/brief.json','utf8'));
const manual = existing.filter((e) => !e.auto);

let auto = [];
for (const feed of FEEDS) {
  try {
    const items = await fetchFeed(feed);
    auto.push(...items);
    console.log(`ok ${feed.url} -> ${items.length}`);
  } catch (e) {
    console.error(`warn ${feed.url}: ${e.message}`);
  }
}

// dedupe by source url/id
const seen = new Set();
auto = auto.filter((e) => {
  const key = e.sources?.[0]?.url || e.id;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

auto.sort((a,b) => String(b.date).localeCompare(String(a.date)) || a.title.localeCompare(b.title));
auto = auto.slice(0, 24);

const merged = [...auto, ...manual].sort((a,b) => String(b.date).localeCompare(String(a.date)));
fs.writeFileSync('src/data/brief.json', JSON.stringify(merged, null, 2) + '\n', 'utf8');
console.log(`Wrote ${merged.length} entries (${auto.length} auto, ${manual.length} manual).`);
