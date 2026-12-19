import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

async function walk(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out;
}

function extractLinks(html) {
  const out = [];
  const re = /\b(?:href|src)=["']([^"'#]+)(?:#[^"']*)?["']/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = m[1];
    if (raw.includes('${')) continue; // template placeholder in client-side JS
    out.push(raw);
  }
  return out;
}

function isInternal(url) {
  if (!url) return false;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('data:') || url.startsWith('javascript:')) return false;
  return true;
}

function resolveTarget(fromFile, url) {
  const clean = url.split('?')[0].split('#')[0];
  if (!clean) return null;
  if (clean.startsWith('/')) return path.join(DIST, clean.replace(/^\/+/, ''));
  return path.resolve(path.dirname(fromFile), clean);
}

async function existsAsFileOrDir(target) {
  try {
    const st = await fs.stat(target);
    if (st.isFile()) return true;
    if (st.isDirectory()) {
      try { await fs.access(path.join(target, 'index.html')); return true; } catch { return false; }
    }
    return false;
  } catch {
    // try .html
    try { await fs.access(target + '.html'); return true; } catch {}
    return false;
  }
}

async function main() {
  const files = (await walk(DIST)).filter((f) => f.endsWith('.html'));
  const errors = [];
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    for (const url of extractLinks(html)) {
      if (!isInternal(url)) continue;
      const clean = url.split('?')[0].split('#')[0];
      if (/^\/(en|fr|tr|es|it|pl)\/404\/?$/.test(clean) || clean === '/404/' || clean === '/404') continue;
      const target = resolveTarget(file, url);
      if (!target) continue;
      // ignore build assets that may not exist in source scan context? dist should have them
      const ok = await existsAsFileOrDir(target);
      if (!ok) errors.push(`${path.relative(DIST, file).replace(/\\/g,'/')}: ${url}`);
    }
  }
  console.log(`[check-internal-links] checked ${files.length} HTML files, errors: ${errors.length}`);
  for (const e of errors.slice(0, 200)) console.log('  BROKEN:', e);
  if (errors.length > 200) console.log(`  ... and ${errors.length - 200} more`);
  if (errors.length > 0) process.exit(1);
  console.log('[check-internal-links] OK');
}

main().catch((e) => { console.error(e?.message || e); process.exit(1); });
