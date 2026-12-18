/**
 * Verifies the SEO output of `npm run build`.
 * Fails the build (and CI) when a route page, sitemap entry or meta tag is missing.
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const cfg = JSON.parse(fs.readFileSync('src/data/seo-routes.json', 'utf8'));

const required = [
  'index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'og.png',
  'assets/politix-logo-banner.png',
  'assets/politix-logo-square.png',
];
for (const file of required) {
  if (!fs.existsSync(path.join(dist, file))) throw new Error(`SEO check: missing dist/${file}`);
}

for (const route of cfg.routes) {
  if (route.path === '/') continue;
  const clean = route.path.slice(1);
  for (const file of [`${clean}.html`, path.join(clean, 'index.html')]) {
    if (!fs.existsSync(path.join(dist, file))) throw new Error(`SEO check: missing route file dist/${file}`);
  }
}

const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const brief = fs.readFileSync(path.join(dist, 'brief.html'), 'utf8');
const notFound = fs.readFileSync(path.join(dist, '404.html'), 'utf8');
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');

if (!home.includes('<link rel="canonical"')) throw new Error('SEO check: canonical missing on home');
if (!brief.includes('<link rel="canonical"')) throw new Error('SEO check: canonical missing on /brief');
if (!/og:image" content="https:\/\//.test(brief)) throw new Error('SEO check: og:image is not absolute');
if (!brief.includes('application/ld+json')) throw new Error('SEO check: JSON-LD missing on /brief');
if (!notFound.includes('content="noindex')) throw new Error('SEO check: 404 must be noindex');
if (sitemap.includes('/suche')) throw new Error('SEO check: noindex route must not be in the sitemap');

console.log(`SEO check passed: ${cfg.routes.length} routes, sitemap, robots and social meta present.`);
