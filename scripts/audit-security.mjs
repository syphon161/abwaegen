import { access, readFile } from 'node:fs/promises';

const required = [
  'src/pages/index.astro',
  'src/layouts/Base.astro',
  'public/_headers',
  'public/robots.txt',
  'public/manifest.webmanifest',
  'public/sw.js',
  'src/worker.js'
];
for (const file of required) await access(file);

const layout = await readFile('src/layouts/Base.astro', 'utf8');
if (!layout.includes('<html')) throw new Error('Missing HTML document in Base layout');
if (!layout.includes('<main')) throw new Error('Missing main landmark in Base layout');

const headers = await readFile('public/_headers', 'utf8');
for (const token of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'frame-ancestors']) {
  if (!headers.includes(token)) throw new Error(`Missing header token in public/_headers: ${token}`);
}

const worker = await readFile('src/worker.js', 'utf8');
for (const token of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'frame-ancestors', 'timingSafeEqual', 'forbidden_origin']) {
  if (!worker.includes(token)) throw new Error(`Missing security token in src/worker.js: ${token}`);
}

// CSP drift check: worker and _headers must agree on the policy line.
const headerCsp = (headers.match(/Content-Security-Policy:\s*(.+)/) || [])[1]?.trim();
const workerCsp = (worker.match(/"Content-Security-Policy":\s*"([^"]+)"/) || [])[1]?.trim();
if (!headerCsp || !workerCsp) throw new Error('Could not extract CSP from public/_headers or src/worker.js');
if (headerCsp !== workerCsp) throw new Error('CSP drift: public/_headers and src/worker.js define different Content-Security-Policy values');

const robots = await readFile('public/robots.txt', 'utf8');
if (!robots.includes('User-agent:')) throw new Error('robots.txt missing User-agent');

const manifest = await readFile('public/manifest.webmanifest', 'utf8');
if (/\uFFFD/.test(manifest) || /Abw.{0,10}gen/.test(manifest) && !manifest.includes('Abwägen')) {
  throw new Error('public/manifest.webmanifest appears to have broken encoding (mojibake)');
}
JSON.parse(manifest);

console.log('audit:security: required files, header tokens, CSP sync and manifest encoding checks passed.');
