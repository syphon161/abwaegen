import { chromium } from 'playwright';

const PAGES = [
  '/',
  '/wahlen/',
  '/parteien/',
  '/argumente/',
  '/vergleich/',
  '/quellen',
  '/umfragen',
  '/aussagen',
  '/neutralitaet',
  '/methodik',
  '/regeln',
  '/charta',
  '/versprechen',
  '/swiper',
  '/politik-check',
  '/argument-check',
  '/aenderungen',
  '/seitenuebersicht',
  '/glossar',
  '/barrierefreiheit',
  '/datenschutz',
  '/impressum',
  '/ki-transparenz',
  '/korrekturen',
  '/quellen-blacklist',
  '/quellen-profile',
  '/einstellungen',
  '/profil',
  '/brief',
];

const INTERACTORS = [
  { selector: '.btn.primary, .btn:not(.primary)', maxPerPage: 5 },
  { selector: '.arg-tab, .compare-chip, .compare-topic-chip', maxPerPage: 3 },
  { selector: '.brief-filter-btn, .arg-filter, .glossar-filter', maxPerPage: 3 },
  { selector: 'input[type="search"]', maxPerPage: 1 },
  { selector: '[role="tab"]', maxPerPage: 2 },
  { selector: 'a.lp-textlink', maxPerPage: 1 },
  { selector: 'select', maxPerPage: 2 },
  { selector: 'button', maxPerPage: 10 },
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  
  let totalErrors = 0;
  const allErrors = [];
  
  for (const pathname of PAGES) {
    console.log(`\n=== Processing ${pathname} ===`);
    const page = await context.newPage();
    const errors = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    page.on('pageerror', err => {
      errors.push('pageerror: ' + err);
    });
    
    try {
      await page.goto(`http://localhost:4321${pathname}`, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(500);
    } catch (e) {
      console.log(`  GOTO ERROR: ${e.message}`);
      await page.close();
      continue;
    }
    
    console.log(`  Console errors on load: ${errors.length}`);
    totalErrors += errors.length;
    allErrors.push(...errors.map(e => `${pathname}: ${e}`));
    
    // Get all interactive elements
    const allInteractives = [];
    
    for (const interactor of INTERACTORS) {
      const elements = await page.$$(interactor.selector);
      for (const el of elements) {
        const isVisible = await el.isVisible();
        const isEnabled = await el.isEnabled();
        if (isVisible && isEnabled) {
          allInteractives.push({ element: el, selector: interactor.selector });
        }
      }
    }
    
    console.log(`  Found ${allInteractives.length} interactive elements`);
    
    // Click each one, but limit per page
    let clicked = 0;
    for (const { element, selector } of allInteractives) {
      if (clicked >= 15) break;
      
      try {
        await element.click({ timeout: 5000 });
        await page.waitForTimeout(100);
        clicked++;
      } catch (e) {
        // Ignore click errors for now
      }
    }
    
    // Wait and check for new errors after interactions
    await page.waitForTimeout(1000);
    
    console.log(`  Clicked ${clicked} elements`);
    
    await page.close();
  }
  
  await browser.close();
  console.log(`\n=== Summary ===`);
  console.log(`Total console errors: ${totalErrors}`);
  if (allErrors.length > 0) {
    console.log('Errors found:');
    for (const err of allErrors.slice(0, 20)) {
      console.log(`  - ${err}`);
    }
  }
  console.log('Done.');
})();
