import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('static asset headers include baseline protections', async () => {
 const h=await readFile('public/_headers','utf8');
 for(const token of ['Content-Security-Policy','frame-ancestors','Strict-Transport-Security','X-Content-Type-Options','Referrer-Policy','Permissions-Policy']) assert.ok(h.includes(token),`missing ${token}`);
});
test('Astro source and static report exist', async () => {
 await readFile('src/pages/index.astro','utf8');
 const r=JSON.parse(await readFile('src/data/neutrality-report.json','utf8'));
 assert.equal(r.externalConnections,0);
});
