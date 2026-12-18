/**
 * Post-build SEO step.
 *
 * - Renders a route-specific <head> (title, description, canonical, Open Graph,
 *   Twitter card, JSON-LD) into the built index.html for every route.
 * - Writes both /route.html and /route/index.html so common static hosts serve them.
 * - Generates sitemap.xml, robots.txt and a noindex 404.html.
 *
 * The domain lives in src/data/seo-routes.json. Override it for a deploy with:
 *   SITE_URL=https://example.com npm run build
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'src/data/seo-routes.json'), 'utf8'));

const SITE_URL = (process.env.SITE_URL || cfg.siteUrl).replace(/\/+$/, '');
const OG_IMAGE = `${SITE_URL}${cfg.image}`;
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const esc = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const pageUrl = (p) => (p === '/' ? `${SITE_URL}/` : `${SITE_URL}${p}`);

function breadcrumbs(route) {
  const crumbs = [{ name: 'Start', url: `${SITE_URL}/` }];
  if (route.path !== '/') crumbs.push({ name: route.label, url: pageUrl(route.path) });
  return crumbs;
}

function jsonLd(route, url) {
  const orgId = `${SITE_URL}/#organization`;
  const siteId = `${SITE_URL}/#website`;
  const pageId = `${url}#webpage`;
  const graph = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: cfg.siteName,
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/assets/politix-logo-square.png`,
        width: 1024,
        height: 1024,
      },
      sameAs: ['https://github.com/syphon161/politix'],
    },
    {
      '@type': 'WebSite',
      '@id': siteId,
      url: `${SITE_URL}/`,
      name: cfg.siteName,
      inLanguage: cfg.language,
      publisher: { '@id': orgId },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/suche?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'WebPage',
      '@id': pageId,
      url,
      name: route.title,
      description: route.description,
      isPartOf: { '@id': siteId },
      inLanguage: cfg.language,
      about: { '@id': orgId },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbs(route).map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: c.url,
      })),
    },
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
}

function seoBlock(route, { canonical = true } = {}) {
  const url = pageUrl(route.path);
  const robots = route.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  const ld = JSON.stringify(jsonLd(route, url), null, 2).replace(/</g, '\\u003c');
  return `<!-- SEO:START -->
    <meta name="description" content="${esc(route.description)}" />
    <meta name="robots" content="${robots}" />
    ${canonical ? `<link rel="canonical" href="${esc(url)}" />` : ''}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(cfg.siteName)}" />
    <meta property="og:locale" content="${esc(cfg.locale)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:title" content="${esc(route.title)}" />
    <meta property="og:description" content="${esc(route.description)}" />
    <meta property="og:image" content="${esc(OG_IMAGE)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Politix – Politik verstehen. Selbst entscheiden." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(route.title)}" />
    <meta name="twitter:description" content="${esc(route.description)}" />
    <meta name="twitter:image" content="${esc(OG_IMAGE)}" />
    <script type="application/ld+json">
${ld}
    </script>
    <!-- SEO:END -->`;
}

function renderPage(route, options) {
  return template
    .replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, seoBlock(route, options))
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`);
}

// --- route pages -----------------------------------------------------------
for (const route of cfg.routes) {
  const html = renderPage(route);
  if (route.path === '/') {
    fs.writeFileSync(path.join(dist, 'index.html'), html);
    continue;
  }
  const clean = route.path.replace(/^\//, '');
  fs.writeFileSync(path.join(dist, `${clean}.html`), html);
  fs.mkdirSync(path.join(dist, clean), { recursive: true });
  fs.writeFileSync(path.join(dist, clean, 'index.html'), html);
}

// --- 404 (SPA fallback, not indexed) ---------------------------------------
const rootRoute = cfg.routes.find((r) => r.path === '/');
fs.writeFileSync(
  path.join(dist, '404.html'),
  renderPage(
    {
      ...rootRoute,
      title: 'Seite nicht gefunden – Politix',
      description: 'Diese Seite existiert nicht. Zur Startseite von Politix.',
      noindex: true,
    },
    { canonical: false },
  ),
);

// --- sitemap ---------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const sitemapRoutes = cfg.routes.filter((r) => !r.noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
  .map(
    (r) => `  <url>
    <loc>${esc(pageUrl(r.path))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.path === '/brief' ? 'daily' : r.priority >= 0.8 ? 'weekly' : 'monthly'}</changefreq>
    <priority>${r.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

// --- robots ----------------------------------------------------------------
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
);

console.log(`SEO: ${cfg.routes.length} Routen, Sitemap und robots.txt für ${SITE_URL} erzeugt.`);
