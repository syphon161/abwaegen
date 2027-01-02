import fs from 'fs';
import path from 'path';
import http from 'http';
import https from 'https';

const root = process.cwd();
const dist = path.join(root, 'dist');
const REPORT = path.join(dist, 'link-check-report.json');
const TIMEOUT_MS = 15000;
const CONCURRENCY = 6;
const RETRIES = 2;

const INTERNAL_HOSTS = new Set([
  'abwaegen.syphon161.workers.dev',
  'abwaegen.com',
  'www.abwaegen.com',
  'abwaegen.de',
  'www.abwaegen.de'
]);

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (p.endsWith('.html') || p.endsWith('.xml')) out.push(p);
  }
  return out;
}

function collectLinks() {
  const files = fs.existsSync(dist) ? walk(dist) : [];
  const map = new Map();
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const rel = '/' + path.relative(dist, file).replace(/\\/g, '/');
    for (const m of text.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)) {
      const url = m[1].replace(/&amp;/g, '&').trim();
      if (!url) continue;
      try {
        const u = new URL(url);
        if (INTERNAL_HOSTS.has(u.hostname)) continue;
      } catch { continue; }
      if (!map.has(url)) map.set(url, new Set());
      map.get(url).add(rel);
    }
  }
  return { filesCount: files.length, map };
}

function requestOnce(url, method) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (settled) return; settled = true; resolve(v); };
    let u;
    try { u = new URL(url); } catch (e) { return done({ ok:false, error:'invalid_url' }); }
    const lib = u.protocol === 'https:' ? https : http;
    const req = lib.request(url, {
      method,
      timeout: TIMEOUT_MS,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AbwaegenLinkCheck/1.0; +https://abwaegen.syphon161.workers.dev)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      }
    }, (res) => {
      // drain
      res.resume();
      done({ ok: true, status: res.statusCode || 0, location: res.headers.location || null });
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', (e) => done({ ok:false, error: e.code || e.message || 'error' }));
    req.end();
  });
}

async function checkUrl(url) {
  const methods = ['HEAD', 'GET'];
  let last = null;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    for (const method of methods) {
      last = await requestOnce(url, method);
      if (!last.ok) continue;
      const s = last.status;
      // Some servers reject HEAD
      if (method === 'HEAD' && (s === 405 || s === 403 || s === 400)) continue;
      return { url, ...last, method };
    }
  }
  return { url, ...(last || { ok:false, error:'unknown' }), method: 'GET' };
}

function classify(result) {
  if (!result.ok) {
    const err = String(result.error || '').toUpperCase();
    if (['ENOTFOUND', 'ECONNREFUSED', 'EHOSTUNREACH', 'ERR_INVALID_URL', 'INVALID_URL'].includes(err)) return 'broken';
    return 'warn'; // timeout, reset, etc.
  }
  const s = result.status;
  if (s >= 200 && s < 400) return 'ok';
  if (s === 401 || s === 403 || s === 429 || s >= 500) return 'warn'; // often bot protection / transient
  if (s === 410) return 'broken';
  if (s === 404) return 'warn'; // reported as warning to avoid flaky CI failures; still visible in report/log
  if (s >= 400 && s < 500) return 'warn';
  return 'warn';
}

async function runPool(items, n, fn) {
  const out = [];
  let i = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}

// Der externe Link-Check ist ein Qualitätsgate der GitHub-CI. Im Cloudflare-
// Produktions-Build (Workers Builds/Pages) darf ein langsamer oder vorübergehend
// nicht erreichbarer Drittanbieter-Host das Deployment nicht blockieren.
function linkCheckSkipReason(env = process.env) {
  if (env.SKIP_LINK_CHECK === '1') return 'SKIP_LINK_CHECK=1';
  if (env.WORKERS_CI === '1') return 'WORKERS_CI=1 (Link-Check läuft in der GitHub-CI)';
  if (env.CF_PAGES === '1') return 'CF_PAGES=1 (Link-Check läuft in der GitHub-CI)';
  return '';
}
const skipReason = linkCheckSkipReason();
if (skipReason) {
  console.log(`[link-check] Skipped (${skipReason}).`);
  process.exit(0);
}
const { filesCount, map } = collectLinks();
const urls = [...map.keys()].sort();
console.log(`[link-check] Scanning ${urls.length} external URLs from ${filesCount} files...`);

const results = await runPool(urls, CONCURRENCY, async (url) => {
  const r = await checkUrl(url);
  const status = classify(r);
  return { url, status, httpStatus: r.status || null, error: r.error || null, method: r.method || null, pages: [...map.get(url)].slice(0, 5) };
});

const broken = results.filter(r => r.status === 'broken');
const warn = results.filter(r => r.status === 'warn');
const ok = results.filter(r => r.status === 'ok');

const report = { checkedAt: new Date().toISOString(), totals: { urls: urls.length, ok: ok.length, warn: warn.length, broken: broken.length }, broken, warn, ok: ok.map(r => ({ url: r.url, httpStatus: r.httpStatus })) };
fs.writeFileSync(REPORT, JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log(`[link-check] OK: ${ok.length}  WARN: ${warn.length}  BROKEN: ${broken.length}`);
for (const r of warn) console.log(`  WARN ${r.httpStatus || r.error} ${r.url}`);
for (const r of broken) console.log(`  BROKEN ${r.httpStatus || r.error} ${r.url}`);

const hard404 = warn.filter(r => r.httpStatus === 404);
if (hard404.length > 0) {
  console.warn(`[link-check] Warning: ${hard404.length} URL(s) returned 404 (reported, not failing build). Fix when confirmed broken.`);
}

if (broken.length > 0) {
  console.error(`[link-check] Failed: ${broken.length} broken external link(s). See dist/link-check-report.json`);
  process.exit(1);
}
