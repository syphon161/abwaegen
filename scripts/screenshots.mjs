/**
 * Playwright-Screenshot-Skript fuer Abwaegen.
 * Erstellt Vollseiten-Screenshots bei 390 und 1440 px in Hell und Dunkel.
 *
 * Voraussetzung: npx playwright install chromium (einmalig)
 * Nutzung: npm run screenshots
 * Optionale Umgebung: SCREENSHOT_DIR=<ordner> (Ziel abweichend von screenshots/)
 *
 * Die Screenshots sind ein Build-Artefakt. Das Verzeichnis screenshots/ enthaelt
 * zusaetzlich kuratierte, versionierte Uebersichtsbilder; die hier erzeugten
 * Dateien tragen das Muster <seite>-<viewport>-<schema>.png.
 */

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const root = process.cwd();
const DIST_DIR = path.join(root, 'dist');
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR
  ? path.resolve(process.env.SCREENSHOT_DIR)
  : path.join(root, 'screenshots');

if (!existsSync(DIST_DIR)) {
  console.error('dist/ fehlt. Bitte zuerst npm run build ausfuehren.');
  process.exit(2);
}

// Viewports: mobil (390 px) und Desktop (1440 px)
const VIEWPORTS = [
  { width: 390, height: 844, name: 'mobile' },
  { width: 1440, height: 900, name: 'desktop' },
];

// Tatsaechliche ausgelieferte Routen (keine Astro-Quelldateinamen).
const PAGES = [
  { name: 'index', label: 'Startseite', route: '/' },
  { name: 'brief', label: 'Brief', route: '/brief/' },
  { name: 'wahlen', label: 'Wahlen', route: '/wahlen/' },
  { name: 'parteien', label: 'Parteien', route: '/parteien/' },
  { name: 'wahlkompass', label: 'Wahlkompass', route: '/wahlkompass/' },
  { name: 'swiper', label: 'Swiper', route: '/swiper/' },
  { name: 'argumente', label: 'Argumente', route: '/argumente/' },
  { name: 'aussagen', label: 'Aussagen', route: '/aussagen/' },
  { name: 'versprechen', label: 'Versprechen', route: '/versprechen/' },
  { name: 'einstellungen', label: 'Einstellungen', route: '/einstellungen/' },
  { name: 'neutralitaet', label: 'Neutralitaet', route: '/neutralitaet/' },
  { name: 'datenschutz', label: 'Datenschutz', route: '/datenschutz/' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

// Statischer Server auf dist/, damit absolute Site-Pfade (/_astro, /fonts, ...)
// korrekt aufgeloest werden. Ein file://-Aufruf wuerde diese Pfade auf die
// Dateisystemwurzel beziehen und Styles/Skripte verlieren.
function serve(req, res) {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    let file = join(DIST_DIR, pathname);
    if (!existsSync(file)) {
      const alt = join(DIST_DIR, pathname + '.html');
      if (existsSync(alt)) file = alt;
    }
    if (!existsSync(file) || statSync(file).isDirectory()) {
      file = join(file, 'index.html');
    }
    if (!existsSync(file)) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    const data = readFileSync(file);
    res.setHeader('Content-Type', MIME[extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(data);
  } catch (err) {
    res.statusCode = 500;
    res.end(String(err && err.message ? err.message : err));
  }
}

const server = createServer(serve);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const screenshotEntries = [];
const failures = [];
let browser;

try {
  browser = await chromium.launch({ headless: true });

  for (const scheme of ['light', 'dark']) {
    // Eigener Kontext pro Farbschema: ueber die Init-Datei wird der gespeicherte
    // Theme-Wert gesetzt, noch bevor das Head-Skript der Seite laeuft.
    const context = await browser.newContext({ colorScheme: scheme });
    await context.addInitScript((theme) => {
      try {
        window.localStorage.setItem('abwaegen-theme', theme);
      } catch {
        // localStorage nicht verfuegbar: Seite faellt auf System-/Standardtheme zurueck.
      }
    }, scheme);
    const page = await context.newPage();

    for (const viewport of VIEWPORTS) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      for (const pageInfo of PAGES) {
        const filename = `${pageInfo.name}-${viewport.name}-${scheme}.png`;
        const filepath = path.join(SCREENSHOT_DIR, filename);
        try {
          const response = await page.goto(base + pageInfo.route, {
            waitUntil: 'networkidle',
            timeout: 45000,
          });
          if (!response || response.status() >= 400) {
            throw new Error(`HTTP ${response ? response.status() : 'keine Antwort'}`);
          }
          await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
          await page.waitForTimeout(350);

          await page.screenshot({ path: filepath, fullPage: true });
          screenshotEntries.push({
            filename,
            alt: `${pageInfo.label} (${viewport.name}, ${scheme})`,
            viewport: viewport.name,
            scheme,
          });
          console.log(`  OK ${filename}`);
        } catch (err) {
          const message = err && err.message ? err.message : String(err);
          failures.push({ page: pageInfo.name, viewport: viewport.name, scheme, error: message });
          console.error(`  FEHLER ${pageInfo.name} ${viewport.name} ${scheme}: ${message}`);
        }
      }
    }

    await context.close();
  }
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

fs.writeFileSync(
  path.join(SCREENSHOT_DIR, 'index.json'),
  JSON.stringify(screenshotEntries, null, 2),
  'utf8',
);

console.log(`\n=== ${screenshotEntries.length} Screenshots erstellt ===`);
console.log(`Verzeichnis: ${SCREENSHOT_DIR}`);

if (failures.length > 0) {
  console.error(`${failures.length} Screenshot(s) fehlgeschlagen:`);
  for (const f of failures) console.error(`  - ${f.page} ${f.viewport} ${f.scheme}: ${f.error}`);
  process.exit(1);
}
