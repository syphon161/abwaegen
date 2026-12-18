import { access, readFile } from 'node:fs/promises';

const required = [
  'public/_headers',
  'public/robots.txt',
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/icons/icon.svg',
  'src/pages/index.astro',
  'src/layouts/Base.astro'
];
for (const path of required) await access(path);

const headers = await readFile('public/_headers', 'utf8');
for (const token of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
  if (!headers.includes(token)) throw new Error(`Missing header token: ${token}`);
}

const robots = await readFile('public/robots.txt', 'utf8');
if (!robots.includes('User-agent:')) throw new Error('robots.txt missing User-agent');

console.log(`Static check passed (${required.length} required files present).`);
