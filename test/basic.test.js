import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('static asset headers include baseline protections', async () => {
  const h = await readFile('public/_headers', 'utf8');
  for (const token of ['Content-Security-Policy', 'frame-ancestors', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    assert.ok(h.includes(token), `missing ${token}`);
  }
});

test('Astro source and report exist', async () => {
  await readFile('src/pages/index.astro', 'utf8');
  const r = JSON.parse(await readFile('src/data/neutrality-report.json', 'utf8'));
  assert.equal(r.externalConnections, 0);
  assert.ok(r.partyCount > 0);
  assert.ok(r.briefCount > 0);
});

test('PWA files exist', async () => {
  await readFile('public/manifest.webmanifest', 'utf8');
  await readFile('public/sw.js', 'utf8');
  await readFile('public/offline.html', 'utf8');
});

test('key pages have no banned evaluative phrases', async () => {
  const { readdir } = await import('node:fs/promises');
  const files = await readdir('src/pages');
  const bad = /(Wahl-O-Mat|beste Partei|schlechteste Partei)/i;
  for (const f of files.filter((x) => x.endsWith('.astro'))) {
    const s = await readFile(`src/pages/${f}`, 'utf8');
    assert.ok(!bad.test(s), `Potentially evaluative language in ${f}`);
  }
});
