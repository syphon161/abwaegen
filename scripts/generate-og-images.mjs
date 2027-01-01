import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const DIST = 'dist';
const outDir = path.join(DIST, 'og');
fs.mkdirSync(outDir, { recursive: true });

function walk(d){ let out=[]; for(const e of fs.readdirSync(d,{withFileTypes:true})){ const p=path.join(d,e.name); if(e.isDirectory()) out.push(...walk(p)); else if(p.endsWith('.html')) out.push(p);} return out; }

function esc(s='') {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function wrapTitle(text, maxChars=28, maxLines=3) {
  const words = String(text).replace(/\s+/g,' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (next.length <= maxChars) { cur = next; continue; }
    if (cur) lines.push(cur);
    cur = w;
    if (lines.length === maxLines - 1) break;
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const used = lines.join(' ').split(' ').length;
  if (used < words.length && lines.length) {
    lines[lines.length-1] = lines[lines.length-1].replace(/[ .,!?:;-]+$/,'') + '…';
  }
  return lines.length ? lines : [text.slice(0,maxChars)];
}

function pageTitle(html, file) {
  const t = (html.match(/<title>([^<]*)<\/title>/i)||[])[1] || '';
  return t.replace(/\s*[\u2013-]\s*Abwägen\s*$/,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').trim() || 'Abwägen';
}

function pageLabel(pathname) {
  if (pathname === '/' || pathname === '/home') return 'Startseite';
  const p = pathname.replace(/^\/(en|fr|tr|es|it|pl|pt)\//,'/').replace(/\/$/,'');
  if (p.startsWith('/brief')) return 'Daily Brief';
  if (p.startsWith('/wahlen') || p.startsWith('/elections')) return 'Wahlen';
  if (p.startsWith('/parteien') || p.startsWith('/parties')) return 'Parteien';
  if (p.startsWith('/argumente') || p.startsWith('/arguments')) return 'Argumente';
  if (p.startsWith('/wahlkompass') || p.startsWith('/compass')) return 'Wahlkompass';
  if (p.startsWith('/neutralitaet') || p.startsWith('/neutrality')) return 'Neutralität';
  if (p.startsWith('/methodik') || p.startsWith('/methodology')) return 'Methodik';
  if (p.startsWith('/quellen') || p.startsWith('/sources')) return 'Quellen';
  if (p.startsWith('/regeln') || p.startsWith('/rules') || p.startsWith('/charta') || p.startsWith('/charter')) return 'Regeln';
  return 'Abwägen';
}

function pathnameFor(file) {
  const rel = path.relative(DIST, file).replace(/\\/g,'/');
  if (rel.endsWith('.html') && !rel.endsWith('index.html')) return '/' + rel.replace(/\.html$/,'');
  return '/' + rel.replace(/index\.html$/,'');
}

function slugFor(pathname) {
  return (pathname.replace(/\/$/, '') || '/home').replace(/^\//,'').replace(/[^a-zA-Z0-9-]/g,'-') || 'home';
}

function svgFor({ title, kicker, pathname }) {
  // The wordmark already says "Abwägen"; do not repeat it in the headline.
  const cleanTitle = String(title).replace(/^Abwägen\s*[-\u2013]\s*/, '');
  const lines = wrapTitle(cleanTitle, 26, 3);
  const lineHeight = 60;
  const titleSize = 52;
  const firstBaseline = 300;
  const titleTspans = lines.map((line, i) => `<tspan x="84" dy="${i===0?0:lineHeight}">${esc(line)}</tspan>`).join('');
  const url = `abwaegen.syphon161.workers.dev${pathname === '/' ? '' : pathname}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${esc(title)}">
  <defs>
    <style>
      .serif { font-family: "Source Serif 4", serif; }
      .sans { font-family: "IBM Plex Sans", sans-serif; }
    </style>
  </defs>
  <!-- Farben entsprechen den zentralen Tokens in src/tokens.css (Standard-Design):
       Hintergrund color-bg, Rahmen color-border, Primär color-link, Text color-text. -->
  <rect width="1200" height="630" fill="#F7F6F2"/>
  <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#D9D6CF" stroke-width="1.5"/>
  <rect x="36" y="36" width="1128" height="8" fill="#0F5C5C"/>

  <!-- wordmark -->
  <text x="84" y="108" class="sans" font-size="28" font-weight="700" letter-spacing="8" fill="#14171F">ABWÄGEN</text>
  <text x="84" y="136" class="sans" font-size="14" letter-spacing="2" fill="#5C6068">ERST ABWÄGEN, DANN WÄHLEN.</text>

  <!-- section label -->
  <rect x="84" y="186" width="13" height="13" fill="#0F5C5C"/>
  <text x="107" y="198" class="sans" font-size="15" font-weight="700" letter-spacing="3" fill="#0F5C5C">${esc(kicker.toUpperCase())}</text>

  <!-- title -->
  <text x="84" y="${firstBaseline}" class="serif" font-size="${titleSize}" font-weight="700" fill="#14171F">${titleTspans}</text>

  <!-- divider -->
  <line x1="84" y1="480" x2="760" y2="480" stroke="#D9D6CF" stroke-width="1.5"/>

  <!-- trust line -->
  <text x="84" y="516" class="sans" font-size="18" fill="#2E333B">Ohne Werbung  ·  Ohne Tracking  ·  Mit Quellen  ·  Open Source</text>
  <text x="84" y="552" class="sans" font-size="16" fill="#5C6068">${esc(url)}</text>

  <!-- scale motif -->
  <circle cx="1000" cy="330" r="168" fill="none" stroke="#ECEAE5" stroke-width="1.5"/>
  <g transform="translate(900.8 227.7) scale(3.1)">
    <path fill="#0F5C5C" fill-rule="evenodd" d="M30 14H34L46.6 53H49.5V56H36.5V53H40.3L36 39.4H26.4L22.6 53H25.8V56H16V53H18.6ZM31.3 23.5L27.5 36.6H35.3Z"/>
    <rect x="7" y="14.2" width="50" height="2.8" rx="1.4" fill="#0F5C5C"/>
    <path d="M9 16L2.8 34M9 16L15.2 34M55 16L48.8 34M55 16L61.2 34" fill="none" stroke="#0F5C5C" stroke-width="1.3" stroke-linecap="round"/>
    <path fill="#0F5C5C" d="M1.5 33.6H16.5C15.6 39 12.6 41.4 9 41.4S2.4 39 1.5 33.6ZM47.5 33.6H62.5C61.6 39 58.6 41.4 55 41.4S48.4 39 47.5 33.6Z"/>
    <circle cx="9" cy="15.6" r="2.3" fill="#0F5C5C"/>
    <circle cx="55" cy="15.6" r="2.3" fill="#0F5C5C"/>
    <circle cx="32" cy="14.2" r="4.6" fill="#C08A2E"/>
  </g>
  <rect x="36" y="586" width="1128" height="8" fill="#0F5C5C"/>
</svg>`;
}

function readFileSafe(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
}

const files = walk(DIST).filter((f) => f.endsWith('.html'));
let count = 0;
for (const file of files) {
  const html = readFileSafe(file);
  if (html === null) continue;
  const pathname = pathnameFor(file);
  const slug = slugFor(pathname);
  const title = pageTitle(html, file);
  const kicker = pageLabel(pathname);
  const svg = svgFor({ title, kicker, pathname });
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: { loadSystemFonts: false, fontFiles: [
      path.join('fonts', 'source-serif-4-regular.ttf'),
      path.join('fonts', 'source-serif-4-bold.ttf'),
      path.join('fonts', 'source-serif-4-semibold.ttf'),
      path.join('fonts', 'ibm-plex-sans-regular.ttf'),
      path.join('fonts', 'ibm-plex-sans-bold.ttf'),
      path.join('fonts', 'ibm-plex-sans-semibold.ttf'),
    ] },
  }).render().asPng();
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, slug + '.png'), png);
  count++;
}

console.log(`OG images: ${count} per-page PNGs generated in dist/og/.`);
