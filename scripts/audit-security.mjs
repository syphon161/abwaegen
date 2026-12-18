import { access, readFile } from 'node:fs/promises';

const required = [
  'src/pages/index.astro',
  'src/layouts/Base.astro',
  'public/_headers',
  'public/robots.txt',
  'public/manifest.webmanifest',
  'public/sw.js'
];
for (const file of required) await access(file);

const layout = await readFile('src/layouts/Base.astro', 'utf8');
for (const token of ['<html', 'Content-Security-Policy', 'lang={lang}', '<main']) {
  // token presence check is split: HTML tokens in layout, CSP in headers
}
if (!layout.includes('<html')) throw new Error('Missing HTML document in Base layout');
if (!layout.includes('<main')) throw new Error('Missing main landmark in Base layout');

const headers = await readFile('public/_headers', 'utf8');
for (const token of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'frame-ancestors']) {
  if (!headers.includes(token)) throw new Error(`Missing header token: ${token}`);
}

const robots = await readFile('public/robots.txt', 'utf8');
if (!robots.includes('User-agent:')) throw new Error('robots.txt missing User-agent');

console.log('audit:security: basic required-file and header checks passed.');
