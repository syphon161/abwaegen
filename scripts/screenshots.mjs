/**
 * Playwright Screenshot Script for politix
 * Erstellt Vollseiten-Screenshots bei 390 und 1440 px in Light und Dark Mode.
 * 
 * Voraussetzung: npx playwright install chromium (einmalig)
 * 
 * Nutzung: npm run screenshots
 * 
 * Output: screenshots/... (wird in .gitignore geführt)
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = path.join(process.cwd(), 'screenshots');
const REPORT_DIR = path.join(process.cwd(), 'reports');

// Viewports: mobile (390px) und desktop (1440px)
const VIEWPORTS = [
  { width: 390, height: 844, name: 'mobile' },
  { width: 1440, height: 900, name: 'desktop' }
];

// Pages to screenshot - using route paths
const PAGES = [
  { name: 'index', label: 'Startseite', file: 'index.astro' },
  { name: 'brief', label: 'Brief', file: 'brief.astro' },
  { name: 'wahlen', label: 'Wahlen', file: 'wahlen/elections.astro' },
  { name: 'parteien', label: 'Parteien', file: 'parteien/parties.astro' },
  { name: 'wahlkompass', label: 'Wahlkompass', file: 'wahlkompass/compass.astro' },
  { name: 'swiper', label: 'Swiper', file: 'swiper/swiper.astro' },
  { name: 'argumente', label: 'Argumente', file: 'argumente/index.astro' },
  { name: 'aussagen', label: 'Aussagen', file: 'aussagen/aussagen.astro' },
  { name: 'versprechen', label: 'Versprechen', file: 'versprechen/versprechen.astro' },
  { name: 'einstellungen', label: 'Einstellungen', file: 'einstellungen/settings.astro' },
  { name: 'neutralitaet', label: 'Neutralität', file: 'neutralitaet/neutrality.astro' },
  { name: 'datenschutz', label: 'Datenschutz', file: 'datenschutz/privacy.astro' }
];

async function main() {
  // Browser starten
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  for (const viewport of VIEWPORTS) {
    for (const scheme of ['light', 'dark']) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      // Set color scheme via CSS meta tag
      await page.addInitScript((scheme) => {
        const meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) {
          meta.setAttribute('content', scheme);
        } else {
          const newMeta = document.createElement('meta');
          newMeta.name = 'color-scheme';
          newMeta.content = scheme;
          document.head.appendChild(newMeta);
        }
      }, scheme);

      for (const pageInfo of PAGES) {
        // Navigiere zur Seite
        const url = pageInfo.file ? `/${pageInfo.file}` : '/';
        await page.goto(`file://${process.cwd()}/dist${url}`, {
          waitUntil: 'networkidle'
        });

        // Warte etwas, damit Inhalte geladen sind
        await page.waitForTimeout(500);

        // Einen sicheren Dateinamen erstellen
        const safePageName = pageInfo.name.replace(/[^\w]/g, '_');
        const filename = `${safePageName}-${viewport.name}-${scheme}.png`;
        const filepath = path.join(SCREENSHOT_DIR, filename);

        // Prüfen, ob Datei bereits existiert
        let exists = false;
        try {
          fs.accessSync(filepath);
          exists = true;
        } catch (_) {}

        if (exists) {
          await page.screenshot({ path: filepath, fullPage: true });
          screenshotEntries.push({
            filename: filename,
            alt: pageInfo.label + ' (' + viewport.name + ', ' + scheme + ')',
            viewport: viewport.name,
            scheme: scheme
          });
        }
      }
    }
  }

  await context.close();
  await browser.close();

  // index.json für Screenshot-Vorschau generieren
  const indexPath = path.join(SCREENSHOT_DIR, 'index.json');
  fs.writeFileSync(indexPath, JSON.stringify(screenshotEntries, null, 2));

  console.log(`\n=== Screenshots erstellt ===`);
  console.log(`Verzeichnis: ${SCREENSHOT_DIR}`);
  console.log(`${screenshotEntries.length} Screenshots erfasst`);
  console.log('Alle Screenshots sind in .gitignore geführt und werden nicht committed.');
}

main().catch((e) => {
  console.error('Fehler:', e);
  process.exit(1);
});