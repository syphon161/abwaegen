import { chromium } from 'playwright';

const BASE_URL = 'http://localhost:5174';
const VIEWPORTS = [
  { width: 320, height: 844, name: '320' },
  { width: 390, height: 844, name: '390' },
  { width: 1440, height: 900, name: '1440' },
];

const ROUTES = [
  '/', '/aenderungen/', '/argumente/', '/aussagen/', '/barrierefreiheit/', '/brief/',
  '/charta/', '/datenschutz/', '/einstellungen/', '/glossar/', '/impressum/',
  '/ki-transparenz/', '/korrekturen/', '/methodik/', '/neutralitaet/',
  '/parteien/', '/parteien/cdu-csu/', '/parteien/spd/', '/parteien/gruene/',
  '/parteien/fdp/', '/parteien/linke/', '/parteien/afd/', '/parteien/bsw/',
  '/parteien/freie-waehler/', '/parteien/volt/', '/parteien/tierschutzpartei/',
  '/parteien/die-partei/', '/parteien/oedp/', '/parteien/die-heimat/', '/parteien/dkp/',
  '/parteien/ssw/', '/politik-check/', '/profil/', '/quellen/', '/quellen-blacklist/',
  '/quellen-profile/', '/regeln/', '/seitenuebersicht/', '/swiper/', '/vergleich/',
  '/versprechen/', '/wahlen/', '/wahlkompass/', '/404/',
];

function detectOverflow() {
  const TOLERANCE = 1.0;
  const vpw = window.innerWidth;
  const overflowing = [];
  const elements = Array.from(document.querySelectorAll('*')).filter((el) => {
    const s = window.getComputedStyle(el);
    return s.display !== 'none' && (el.offsetWidth > 0 || el.offsetHeight > 0);
  });
  for (const el of elements) {
    const r = el.getBoundingClientRect();
    const overRight = r.right - vpw;
    const overLeft = -r.left;
    if (overRight > TOLERANCE || overLeft > TOLERANCE) {
      overflowing.push({
        tag: el.tagName,
        id: el.id || '',
        class: el.className || '',
        overflowR: Number(overRight.toFixed(2)),
        overflowL: Number(overLeft.toFixed(2)),
        right: Number(r.right.toFixed(2)),
        width: Number(r.width.toFixed(2)),
        sel: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className ? '.' + String(el.className).split(' ').slice(0, 2).map((c) => c.trim()).join('.') : ''),
      });
    }
  }
  const total = Math.max(0, document.documentElement.scrollWidth - vpw);
  return { vpw, totalScrollOverflow: Number(total.toFixed(2)), overflowing };
}

async function checkRoute(page, route, viewport) {
  try {
    const response = await page.goto(BASE_URL + route, { waitUntil: 'domcontentloaded', timeout: 25000 });
    if (!response || response.status() >= 400) {
      return { route, viewport: viewport.name, error: `HTTP ${response?.status()}` };
    }
    await page.waitForTimeout(300);
    const result = await page.evaluate(detectOverflow);
    if (result.totalScrollOverflow > 1.0 || (result.overflowing && result.overflowing.length > 0)) {
      return { route, viewport: viewport.name, ...result };
    }
    return { route, viewport: viewport.name, ok: true };
  } catch (err) {
    return { route, viewport: viewport.name, error: err.message };
  }
}

async function main() {
  const failures = [];

  for (const viewport of VIEWPORTS) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ locale: 'de-DE' });
    const page = await context.newPage();
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const route of ROUTES) {
      const res = await checkRoute(page, route, viewport);
      if (res.ok) {
        process.stdout.write('.');
      } else if (res.error) {
        process.stdout.write('F');
        failures.push(res);
      } else {
        process.stdout.write('!');
        failures.push(res);
        console.log(`\n[@${viewport.name}px] ${res.route}: scrollOverflow=${res.totalScrollOverflow}px elements=${res.overflowing.length}`);
        for (const it of res.overflowing.slice(0, 10)) {
          const side = it.overflowR > 0 ? `rechts +${it.overflowR}px` : `links -${it.overflowL}px`;
          console.log(`    ${side}  ${it.sel}  right=${it.right} width=${it.width}`);
        }
      }
    }

    console.log(`\n=== Viewport ${viewport.name}px done ===`);
    await browser.close();
  }

  console.log('\n\n=== ERGEBNIS ===');
  if (failures.length === 0) {
    console.log('Keine Ueberstaende gefunden.');
    process.exit(0);
  }

  for (const f of failures) {
    if (f.error) continue;
    console.log(`\n[${f.route}] @${f.viewport}px scrollOverflow=${f.totalScrollOverflow}px elements=${(f.overflowing || []).length}`);
    if (f.error) {
      console.log(`  FEHLER: ${f.error}`);
      continue;
    }
    for (const it of (f.overflowing || []).slice(0, 15)) {
      const side = it.overflowR > 0 ? `rechts +${it.overflowR}px` : `links -${it.overflowL}px`;
      console.log(`  ${side}  ${it.sel}  right=${it.right} width=${it.width}`);
    }
    if ((f.overflowing || []).length > 15) console.log(`  ... und ${f.overflowing.length - 15} weitere`);
  }
  console.log(`\n${failures.length} Route/Viewport-Kombinationen mit Ueberstaenden.`);
  process.exit(1);
}

main().catch((err) => {
  console.error('FATAL:', err);
  process.exit(2);
});
