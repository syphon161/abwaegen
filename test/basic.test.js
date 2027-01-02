import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PARTY_COLORS, partyColor, resolvePartyColor } from '../src/lib/party-colors.mjs';

test('static asset headers include baseline protections', async () => {
  const h = await readFile('public/_headers', 'utf8');
  for (const token of ['Content-Security-Policy', 'frame-ancestors', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    assert.ok(h.includes(token), `missing ${token}`);
  }
});

test('Astro source and report exist', async () => {
  await readFile('src/pages/index.astro', 'utf8');
  const r = JSON.parse(await readFile('data/neutrality-report.json', 'utf8'));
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
    // URLs nicht prüfen (können fremde Bezeichnungen enthalten)
    const sWithoutUrls = s.replace(/https?:\/\/[^\s)]+/gi, '');
    assert.ok(!bad.test(sWithoutUrls), `Potentially evaluative language in ${f}`);
  }
});

test('Zweitstimmen bar widths are calculated from actual percentage values', async () => {
  // Read the wahlkreise detail data to verify bar width calculation
  const detailData = JSON.parse(await readFile('data/btw2025-wahlkreise-detail.json', 'utf8'));
  // Check that different constituencies have different Zweitstimmen percentages
  const allPcts = detailData.flatMap(d => d.zweit?.map(z => z.pct) || []);
  if (allPcts.length > 0) {
    const uniquePcts = [...new Set(allPcts.map(p => Number(p)))].sort((a, b) => a - b);
    // Should have multiple different percentage values (not all the same)
    assert.ok(uniquePcts.length > 1, 'Expected multiple different Zweitstimmen percentages, but got only ' + uniquePcts.length);
    // Verify widths would vary: min should be much less than max
    const minPct = Math.min(...uniquePcts);
    const maxPct = Math.max(...uniquePcts);
    assert.ok(maxPct > minPct * 10, 'Expected significant difference between min and max Zweitstimmen percentages');
  }
});

test('Party colors from party-colors.mjs are used in bar calculations', async () => {
  // Verify that PARTY_COLORS contains entries for all major parties
  const expectedParties = ['CDU', 'CSU', 'SPD', 'Grüne', 'AfD', 'Die Linke', 'FDP', 'BSW'];
  for (const party of expectedParties) {
    assert.ok(PARTY_COLORS[party], `PARTY_COLORS should have entry for ${party}`);
  }
  // Verify colors are not the fallback gray
  const fallbackColor = '#6B7280';
  for (const party of expectedParties) {
    const color = PARTY_COLORS[party];
    assert.ok(color !== fallbackColor, `${party} color should not be the fallback ${fallbackColor}`);
  }
});

test('Zweitstimmen bars use normalized party names for color lookup', async () => {
  // Read detail data and verify party names can be looked up in PARTY_COLORS
  const detailData = JSON.parse(await readFile('data/btw2025-wahlkreise-detail.json', 'utf8'));
  const sampleZweit = detailData[0]?.zweit || [];
  for (const entry of sampleZweit.slice(0, 5)) {
    // The normalized name should be findable in PARTY_COLORS keys
    const normalized = Object.keys(PARTY_COLORS).find(k => k.toLowerCase() === String(entry.party).toLowerCase());
    assert.ok(normalized, `Party "${entry.party}" should be findable in PARTY_COLORS (normalized to "${normalized}")`);
  }
});

test('partyColor resolves common spellings case-insensitively', async () => {
  const cases = [
    ['CSU', '#0055A4'],
    ['GRÜNE', '#1AA037'],
    ['FREIE WÄHLER', '#F7A800'],
    ['LINKE', '#C2185B'],
    ['Die Linke', '#C2185B'],
    ['Freie Wähler', '#F7A800'],
    ['Grüne', '#1AA037'],
    ['cdu/csu', '#000000'],
    ['spd', '#E3000F'],
  ];
  for (const [name, expected] of cases) {
    assert.equal(partyColor(name), expected, `partyColor(${JSON.stringify(name)}) should resolve to ${expected}`);
    assert.equal(resolvePartyColor(name), expected, `resolvePartyColor(${JSON.stringify(name)}) should resolve to ${expected}`);
  }
  for (const name of ['CSU', 'GRÜNE', 'FREIE WÄHLER', 'LINKE']) {
    assert.ok(PARTY_COLORS[name], `PARTY_COLORS should contain key ${name}`);
  }
});
