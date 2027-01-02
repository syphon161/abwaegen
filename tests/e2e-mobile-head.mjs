import { chromium } from 'playwright';
import { spawn } from 'child_process';
import http from 'http';

const BASE = 'http://localhost:4321';
let previewProc = null;

function waitForReady(retries = 120) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    function once() {
      attempts += 1;
      const req = http.get(`${BASE}/`, () => resolve());
      req.on('error', () => {
        if (attempts >= retries) reject(new Error(`Server ${BASE} nicht erreichbar`));
        else setTimeout(once, 250);
      });
    }
    once();
  });
}

async function main() {
  if (!process.env.E2E_PREVIEW) {
    previewProc = spawn('npx.cmd', ['astro', 'preview', '--port', '4321', '--host', 'localhost'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    previewProc.stdout.on('data', (d) => process.stdout.write(`[preview] ${d}`));
    previewProc.stderr.on('data', (d) => process.stderr.write(`[preview] ${d}`));
  }
  await waitForReady();

  const failures = [];
  const fail = (msg) => { failures.push(msg); console.error('FEHLER: ' + msg); };

  const browser = await chromium.launch();
  const errors = [];

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await mobile.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);

  const wordmark = page.locator('.masthead .brand-wordmark');
  const markMobile = page.locator('.masthead .brand-mark-mobile');
  if (!(await wordmark.isVisible())) fail('Wortmarke im mobilen Kopf nicht sichtbar');
  if (await markMobile.isVisible()) fail('Waagen-Marke im mobilen Kopf sichtbar (soll ausgeblendet sein)');
  const lockup = page.locator('.masthead .brand-lockup');
  const lockLabel = await lockup.getAttribute('aria-label');
  if (!lockLabel || !lockLabel.includes('Abwägen')) fail('Lockup fehlt „Abwägen“: ' + lockLabel);

  if (!(await page.locator('#search-toggle').isVisible())) fail('Suche im mobilen Kopf nicht sichtbar');
  for (const id of ['trust-toggle', 'settings-toggle', 'lang-toggle', 'nav-toggle']) {
    if (await page.locator(`#${id}`).isVisible()) fail(`${id} im mobilen Kopf sichtbar (soll nicht)`);
  }

  const moreBtn = page.locator('#more-toggle-mobile');
  if (!(await moreBtn.isVisible())) fail('„Mehr"-Schalter in der unteren Leiste fehlt');
  await moreBtn.click();
  await page.waitForTimeout(300);
  const sheet = page.locator('#more-menu');
  if (!(await sheet.isVisible())) fail('„Mehr"-Sheet oeffnet sich nicht');

  const english = page.locator('#more-menu a[hreflang="en"]');
  if (!(await english.isVisible())) fail('Sprache „Englisch“ im Sheet fehlt');
  const german = page.locator('#more-menu a[hreflang="de"]');
  if (!(await german.isVisible())) fail('Sprache „Deutsch“ im Sheet fehlt');
  const profil = page.locator('#more-menu a[href="/profil/"]');
  if (!(await profil.isVisible())) fail('Profil-Link im Sheet fehlt');
  for (const choice of ['light', 'system', 'dark']) {
    if (!(await page.locator(`#more-menu [data-theme-choice="${choice}"]`).isVisible()))
      fail('Theme-Button ' + choice + ' im Sheet fehlt');
  }

  await english.click();
  await page.waitForTimeout(400);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') fail('Sprachklick wechselt nicht auf Englisch');
  if (page.url() !== `${BASE}/en/`) fail('Sprachklick navigiert nicht nach /en/');

  await page.locator('#more-toggle-mobile').click();
  await page.waitForTimeout(300);
  await page.locator('#more-menu a[hreflang="de"]').click();
  await page.waitForTimeout(400);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'de') fail('Rueckwechsel auf Deutsch fehlgeschlagen');
  if (page.url() !== `${BASE}/`) fail('Rueckwechsel navigiert nicht auf die Startseite');

  await page.locator('#more-toggle-mobile').click();
  await page.waitForTimeout(300);
  await page.locator('#more-menu [data-theme-choice="dark"]').click();
  await page.waitForTimeout(300);
  if (!(await page.evaluate(() => document.documentElement.classList.contains('dark'))))
    fail('Theme-Klick aktiviert Dark-Mode nicht');
  await page.locator('#more-toggle-mobile').click();
  await page.waitForTimeout(300);
  await page.locator('#more-menu [data-theme-choice="light"]').click();
  await page.waitForTimeout(300);
  if (await page.evaluate(() => document.documentElement.classList.contains('dark')))
    fail('Hell-Theme schaltet Dark-Mode nicht aus');

  await page.locator('#more-toggle-mobile').click();
  await page.waitForTimeout(300);
  await profil.click();
  await page.waitForTimeout(400);
  if (page.url() !== `${BASE}/profil/`) fail('Profil-Klick navigiert nicht nach /profil/');

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.locator('#more-toggle-mobile').click();
  await page.waitForTimeout(300);
  const links = await page.locator('#more-menu a[href]').all();
  for (const el of links) {
    const href = await el.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:')) continue;
    try {
      const res = await page.request.fetch(new URL(href, BASE).href);
      if (res.status() >= 400) fail(`Sheet-Link ${href} -> ${res.status()}`);
    } catch (e) { fail(`Sheet-Link ${href} Fetch-Fehler: ${e.message}`); }
  }

  await mobile.close();

  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dpage = await desk.newPage();
  dpage.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  dpage.on('pageerror', (e) => errors.push(e.message));
  await dpage.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await dpage.waitForTimeout(300);

  if (!(await dpage.locator('.masthead .brand-wordmark').isVisible())) fail('Wortmarke im Desktop-Kopf nicht sichtbar');
  for (const id of ['trust-toggle', 'settings-toggle', 'lang-toggle', 'search-toggle']) {
    if (!(await dpage.locator(`#${id}`).isVisible())) fail(`${id} im Desktop-Kopf nicht sichtbar`);
  }
  if (await dpage.locator('#more-toggle-mobile').isVisible()) fail('Mobile Untere Leiste auf Desktop sichtbar');
  await desk.close();
  await browser.close();

  if (previewProc) previewProc.kill();

  if (errors.length) fail('Console-/Seitenfehler: ' + errors.join(' | '));
  if (failures.length) {
    console.log(`FEHLGESCHLAGEN: ${failures.length} Pruefungen`);
    process.exit(1);
  }
  console.log('Alle Mobile-Kopf- und Mehr-Menue-Pruefungen bestanden.');
}

main().catch((e) => { console.error(e); try { if (previewProc) previewProc.kill(); } catch {} process.exit(1); });
