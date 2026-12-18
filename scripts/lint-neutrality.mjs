import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir)) {
    const p = join(dir, entry);
    const s = await stat(p);
    if (s.isDirectory()) out.push(...await walk(p));
    else if (p.endsWith('.astro') || p.endsWith('.md') || p.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = await walk('src/pages');
const bad = /(Wahl-O-Mat|beste Partei|schlechteste Partei)/i;
for (const f of files) {
  const s = await readFile(f, 'utf8');
  if (bad.test(s)) throw new Error(`Potentially evaluative language in ${f}`);
}
console.log(`lint:neutrality passed for ${files.length} pages (no evaluative terms detected).`);
