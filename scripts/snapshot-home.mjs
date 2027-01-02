import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_HOME = path.join(ROOT, 'dist/index.html');
const SNAP = path.join(ROOT, 'tests/snapshots/home.snapshot.html');
const update = process.argv.includes('--update');

function normalize(html) {
  return String(html)
    .replace(/\r\n/g, '\n')
    .replace(/data-countdown-date="[^"]+"/g, 'data-countdown-date="__DATE__"')
    .replace(/\b\d{1,2}\.\s+\w+\s+\d{4}\b/g, '__DATE_TEXT__')
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '__ISO_DATE__')
    .replace(/<span class="badge">\d+ Eintr.*?<\/span>/g, '<span class="badge">__COUNT__</span>')
    .replace(/Stand: [^<]+/g, 'Stand: __DATE__')
    .trim() + '\n';
}

async function main() {
  const html = normalize(await fs.readFile(DIST_HOME, 'utf8'));
  if (update) {
    await fs.mkdir(path.dirname(SNAP), { recursive: true });
    await fs.writeFile(SNAP, html, 'utf8');
    console.log('[snapshot-home] updated', path.relative(ROOT, SNAP));
    return;
  }
  let expected;
  try { expected = await fs.readFile(SNAP, 'utf8'); } catch {
    console.error('[snapshot-home] Missing snapshot. Run: node scripts/snapshot-home.mjs --update');
    process.exit(1);
  }
  // Dieselbe Normalisierung wie fuer die frisch gebaute Seite anwenden, damit
  // CRLF-Checkouts auf Windows keinen kuenstlichen Unterschied erzeugen.
  expected = normalize(expected);
  if (expected !== html) {
    const out = path.join(ROOT, 'tests/snapshots/home.actual.html');
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, html, 'utf8');
    console.error('[snapshot-home] Snapshot mismatch. See tests/snapshots/home.actual.html');
    process.exit(1);
  }
  console.log('[snapshot-home] OK');
}

main().catch((e) => { console.error(e?.message || e); process.exit(1); });
