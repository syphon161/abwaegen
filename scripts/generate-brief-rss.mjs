import fs from 'fs';
import path from 'path';
import { briefDetailPath } from '../src/lib/brief-view.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const site = 'https://abwaegen.syphon161.workers.dev';

function readJson(rel){ return JSON.parse(fs.readFileSync(path.join(root,rel),'utf8')); }
function esc(s=''){
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&apos;');
}
function norm(s){ return String(s ?? '').replace(/\s+/g,' ').trim(); }
function clip(s,n=400){ s=norm(s); return s.length>n ? s.slice(0,n-1).trimEnd()+'…' : s; }
function toRfc822(dateStr){
  const d = new Date(dateStr + 'T06:00:00Z');
  if (Number.isNaN(d.getTime())) return new Date().toUTCString();
  return d.toUTCString();
}

const data = readJson('src/data/brief.json');
const items = (Array.isArray(data) ? data : (data.items || []))
  .filter(x => x && (x.title || x.id))
  .sort((a,b)=> String(b.date||'').localeCompare(String(a.date||'')));

const selfUrl = `${site}/brief/feed.xml`;
const channelTitle = 'Abwägen - Daily Brief';
const channelDesc = 'Quellenbasierte Einordnung politischer Nachrichten. Gleiche Regeln, offene Quellen, sichtbare Lücken.';
const lastBuild = items.length ? toRfc822(items[0].date) : new Date().toUTCString();

const itemXml = items.map((item) => {
  const title = norm(item.title || item.id);
  const link = `${site}${briefDetailPath(item.date, item.id)}`;
  const guid = `${site}/brief/#${encodeURIComponent(item.id || item.date || title)}`;
  const pubDate = toRfc822(item.date || new Date().toISOString().slice(0,10));
  const desc = clip(item.summary || item.why || '');
  const why = clip(item.why || '');
  const sources = Array.isArray(item.sources) ? item.sources.filter(s=>s && s.url) : [];
  const sourceLines = sources.map(s => `<li><a href="${esc(s.url)}">${esc(norm(s.label || s.publisher || s.title || s.url))}</a>${s.title && s.publisher ? `: ${esc(norm(s.title))}` : ''}</li>`).join('');
  const html = `<p>${esc(desc)}</p>${why && why !== desc ? `<p><strong>Warum das wichtig ist:</strong> ${esc(why)}</p>` : ''}${sourceLines ? `<p><strong>Quellen:</strong></p><ul>${sourceLines}</ul>` : ''}`;
  return `    <item>
      <title>${esc(title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">${esc(guid)}</guid>
      <pubDate>${esc(pubDate)}</pubDate>
      <description>${esc(desc)}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
    </item>`;
}).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${esc(channelTitle)}</title>
    <link>${site}/brief/</link>
    <description>${esc(channelDesc)}</description>
    <language>de-de</language>
    <lastBuildDate>${esc(lastBuild)}</lastBuildDate>
    <atom:link href="${esc(selfUrl)}" rel="self" type="application/rss+xml" />
${itemXml}
  </channel>
</rss>
`;

fs.mkdirSync(path.join(dist,'brief'), { recursive: true });
fs.writeFileSync(path.join(dist,'brief','feed.xml'), xml, 'utf8');
console.log(`brief rss: ${items.length} items / dist/brief/feed.xml`);
