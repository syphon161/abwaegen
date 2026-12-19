import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out;
}

async function main() {
  const files = (await walk(DIST)).filter((f) => f.endsWith('.html'));
  const errors = [];
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    const hs = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
    if (hs.length === 0) continue;
    const h1 = hs.filter((n) => n === 1).length;
    if (h1 !== 1) errors.push(`${path.relative(DIST,file).replace(/\\/g,'/')}: expected exactly 1 h1, found ${h1}`);
    let prev = 1;
    for (const n of hs) {
      if (n > prev + 1) { errors.push(`${path.relative(DIST,file).replace(/\\/g,'/')}: heading jump h${prev} -> h${n}`); break; }
      prev = n;
    }
  }
  console.log(`[check-headings] checked ${files.length} pages, errors: ${errors.length}`);
  for (const e of errors.slice(0, 200)) console.log('  ERROR:', e);
  if (errors.length > 0) process.exit(1);
  console.log('[check-headings] OK');
}

main().catch((e) => { console.error(e?.message || e); process.exit(1); });
