/**
 * Generates dist/sitemap.xml from the pages Astro actually built.
 * Uses each page's canonical URL, skips noindex pages, and refreshes the
 * Sitemap line in robots.txt. No extra dependency needed.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DIST = 'dist';

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(p)));
    else if (entry.name.endsWith('.html')) files.push(p);
  }
  return files;
}

async function collectCanonicals() {
  const files = await walk(DIST);
  const found = [];
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    if (/<meta name="robots" content="noindex/i.test(html)) continue;
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    if (!canonical) continue;
    const pathname = new URL(canonical, 'https://abwaegen.syphon161.workers.dev').pathname;
    if (['/404', '/404/', '/404.html', '/offline', '/offline.html', '/placeholder', '/placeholder.html'].includes(pathname)) continue;
    found.push(canonical);
  }
  return { files, found };
}

let { files, found } = await collectCanonicals();
for (let attempt = 0; attempt < 3 && (files.length === 0 || found.length === 0); attempt++) {
  // Retry: guards against transient FS visibility during chained builds on Windows.
  await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  ({ files, found } = await collectCanonicals());
}

// Redirect pages may carry a relative canonical - resolve everything against
// the first absolute URL we saw (or the configured production origin).
const base = found.find((u) => /^https?:\/\//.test(u)) ?? 'https://abwaegen.syphon161.workers.dev';
const urls = new Set(found.map((u) => new URL(u, base).href));

const sorted = [...urls].sort();
if (sorted.length === 0) throw new Error('Sitemap: no canonical URLs found - did the build run? (cwd=' + process.cwd() + ', files=' + files.length + ', found=' + found.length + ')');
const origin = new URL(sorted[0]).origin;
const today = new Date().toISOString().slice(0, 10);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sorted.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap);

let robots = 'User-agent: *\nAllow: /\n';
try {
  robots = await readFile(path.join(DIST, 'robots.txt'), 'utf8');
} catch {
  /* no source robots.txt: use the default */
}
robots = robots.replace(/^Sitemap:.*$/gim, '').trimEnd() + `\n\nSitemap: ${origin}/sitemap.xml\n`;
await writeFile(path.join(DIST, 'robots.txt'), robots);

console.log(`Sitemap: ${sorted.length} URLs f?r ${origin} erzeugt. robots.txt aktualisiert.`);
