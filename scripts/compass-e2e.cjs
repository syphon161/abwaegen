const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  const errors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('CONSOLE ERROR: ' + msg.text());
  });
  page.on('pageerror', (e) => errors.push('PAGE ERROR: ' + e.message));

  const dismissOverlay = async () => {
    await page.evaluate(() => {
      const o = document.querySelector('vite-error-overlay');
      if (o) o.remove();
    }).catch(() => {});
  };

  await page.goto('http://localhost:4321/wahlkompass/', { waitUntil: 'load' });
  await dismissOverlay();
  await page.waitForSelector('#wk-start-btn', { state: 'visible', timeout: 30000 });

  const header = page.locator('.site-top');
  const headerBox = await header.boundingBox();
  console.log('Header height:', headerBox ? headerBox.height.toFixed(2) + 'px' : 'nicht gefunden');

  const taste1 = page.locator('.wk-answer-key').first();
  const taste1Visible = await taste1.isVisible();
  console.log('Taste 1 sichtbar (hover:none -> ausgeblendet):', taste1Visible);

  const quizStyle = await page.locator('#wk-quiz').evaluate((el) => getComputedStyle(el).scrollMarginTop);
  console.log('scroll-margin-top:', quizStyle);

  const paddingBottom = await page.locator('#wk-quiz').evaluate((el) => getComputedStyle(el).paddingBottom);
  console.log('padding-bottom (FAB-Schutz):', paddingBottom);

  await page.locator('#wk-start-btn').click();
  await dismissOverlay();
  await page.waitForSelector('#wk-quiz:not([hidden])', { state: 'visible' });

  for (let i = 0; i < 20; i++) {
    await dismissOverlay();
    const progress = await page.locator('#wk-progress-left').textContent();
    console.log('Progress:', progress.trim());
    await page.locator('[data-answer="2"]').first().click();
    await dismissOverlay();
    await page.waitForTimeout(100);
  }

  await dismissOverlay();
  await page.waitForSelector('#wk-done:not([hidden])', { state: 'visible' });
  const donePadding = await page.locator('#wk-done .actions').evaluate((el) => getComputedStyle(el).paddingBottom);
  console.log('done .actions padding-bottom:', donePadding);

  await page.locator('#wk-show-results').click();
  await dismissOverlay();
  await page.waitForSelector('#wk-results-section:not([hidden])', { state: 'visible' });

  const resultCount = await page.locator('.compass-result-card').count();
  console.log('Ergebniskarten:', resultCount);

  const doneText = await page.locator('#wk-done-text').textContent();
  console.log('Done-Text:', doneText.trim());

  if (errors.length) {
    console.log('FEHLER:');
    errors.forEach((e) => console.log(' - ' + e));
    process.exit(1);
  }

  console.log('Durchlauf erfolgreich abgeschlossen.');
  await browser.close();
})();
