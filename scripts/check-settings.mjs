import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const dist = join(process.cwd(), 'dist');
if (!existsSync(dist)) { console.error('dist/ fehlt'); process.exit(2); }
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const server = createServer((req,res)=>{
  try{
    const u=new URL(req.url,'http://localhost'); let p=decodeURIComponent(u.pathname); if(p.endsWith('/')) p+='index.html';
    let f=join(dist,p); if(!existsSync(f) && existsSync(f+'.html')) f=f+'.html';
    if(existsSync(f) && statSync(f).isDirectory()) f=join(f,'index.html');
    if(!existsSync(f)){res.statusCode=404;res.end('not found');return;}
    res.setHeader('Content-Type', mime[extname(f).toLowerCase()]||'application/octet-stream');
    res.end(readFileSync(f));
  }catch(e){res.statusCode=500;res.end(String(e));}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({headless:true});
const context = await browser.newContext({viewport:{width:1280,height:900}});
const page = await context.newPage();
const errors = [];
const ok = (name, cond) => { if(cond) console.log('OK  ' + name); else { console.log('FAIL '+name); errors.push(name); } };

await page.goto(base + '/einstellungen/', {waitUntil:'networkidle'});
await page.waitForTimeout(100);

// helper: visible locator
const visible = (sel) => page.locator(sel).filter({hasNot: page.locator('[hidden]')}); // rough

// Theme buttons (on page panel, not header popover)
const pagePanel = page.locator('.settings-page-card [data-settings-panel]');
ok('settings panel exists', await pagePanel.count() > 0);

async function getState(){
  return page.evaluate(() => ({
    themeMode: document.documentElement.dataset.themeMode,
    theme: document.documentElement.dataset.theme,
    darkClass: document.documentElement.classList.contains('dark'),
    contrast: document.documentElement.dataset.contrast,
    contrastClass: document.documentElement.classList.contains('contrast'),
    motion: document.documentElement.dataset.motion,
    reduceMotionClass: document.documentElement.classList.contains('reduce-motion'),
    textSizePercent: document.documentElement.dataset.textSizePercent,
    fontSize: document.documentElement.style.fontSize,
    lsTheme: localStorage.getItem('abwaegen-theme'),
    lsText: localStorage.getItem('abwaegen-text-size'),
    lsContrast: localStorage.getItem('abwaegen-contrast'),
    lsMotion: localStorage.getItem('abwaegen-reduce-motion'),
  }));
}

// Dark
await pagePanel.locator('[data-theme-choice="dark"]').click();
await page.waitForTimeout(50);
let s = await getState();
ok('dark: themeMode', s.themeMode==='dark');
ok('dark: data-theme', s.theme==='dark');
ok('dark: class', s.darkClass===true);
ok('dark: localStorage', s.lsTheme==='dark');

// Light
await pagePanel.locator('[data-theme-choice="light"]').click();
await page.waitForTimeout(50);
s = await getState();
ok('light: themeMode', s.themeMode==='light');
ok('light: data-theme', s.theme==='light');
ok('light: class removed', s.darkClass===false);
ok('light: localStorage', s.lsTheme==='light');

// System
await pagePanel.locator('[data-theme-choice="system"]').click();
await page.waitForTimeout(50);
s = await getState();
ok('system: themeMode', s.themeMode==='system');
ok('system: localStorage', s.lsTheme==='system');

// Named design replaces the appearance choice
async function designState(){
  return page.evaluate(() => {
    const panel = document.querySelector('.settings-page-card [data-settings-panel]');
    return {
      name: document.documentElement.dataset.themeName,
      stored: localStorage.getItem('abwaegen-theme-design'),
      modes: [...panel.querySelectorAll('[data-theme-choice][aria-pressed="true"]')].map((el) => el.getAttribute('data-theme-choice')),
      designs: [...panel.querySelectorAll('[data-theme-design][aria-pressed="true"]')].map((el) => el.getAttribute('data-theme-design')),
    };
  });
}
await pagePanel.locator('[data-theme-design="alizedezign"]').click();
await page.waitForTimeout(50);
let d = await designState();
ok('design: applied', d.name==='alizedezign' && d.stored==='alizedezign');
ok('design: no appearance mode selected', d.modes.length===0);
ok('design: exactly one design selected', d.designs.length===1 && d.designs[0]==='alizedezign');

await page.reload({waitUntil:'networkidle'});
await page.waitForTimeout(100);
d = await designState();
ok('design: persisted after reload', d.name==='alizedezign' && d.stored==='alizedezign');
ok('design reload: no appearance mode selected', d.modes.length===0);

// Choosing an appearance mode leaves the design again
await pagePanel.locator('[data-theme-choice="system"]').click();
await page.waitForTimeout(50);
d = await designState();
const systemPressed = await pagePanel.locator('[data-theme-choice="system"]').getAttribute('aria-pressed');
ok('design: cleared by appearance choice', d.name==='' && d.stored===null);
ok('design: appearance choice selected again', systemPressed==='true');

// Contrast on
const contrastToggle = pagePanel.locator('[data-contrast-toggle]');
await contrastToggle.check({force:false});
await page.waitForTimeout(50);
s = await getState();
ok('contrast on: class', s.contrastClass===true);
ok('contrast on: data-contrast', s.contrast==='high');
ok('contrast on: localStorage', s.lsContrast==='high');
ok('contrast on: checked', await contrastToggle.isChecked());

// Contrast off
await contrastToggle.uncheck({force:false});
await page.waitForTimeout(50);
s = await getState();
ok('contrast off: class', s.contrastClass===false);
ok('contrast off: data-contrast', s.contrast==='normal');
ok('contrast off: localStorage', s.lsContrast==='normal');

// Motion on (reduce)
const motionToggle = pagePanel.locator('[data-motion-toggle]');
await motionToggle.check({force:false});
await page.waitForTimeout(50);
s = await getState();
ok('motion reduce: class', s.reduceMotionClass===true);
ok('motion reduce: data-motion', s.motion==='reduce');
ok('motion reduce: localStorage', s.lsMotion==='reduce');
ok('motion reduce: checked', await motionToggle.isChecked());

// Motion off
await motionToggle.uncheck({force:false});
await page.waitForTimeout(50);
s = await getState();
ok('motion full: class', s.reduceMotionClass===false);
ok('motion full: data-motion', s.motion==='full');
ok('motion full: localStorage', s.lsMotion==='full');

// Text size 125%
const slider = pagePanel.locator('[data-text-size-slider]');
await slider.evaluate((el) => {
  el.value = '125';
  el.dispatchEvent(new Event('input', {bubbles:true}));
  el.dispatchEvent(new Event('change', {bubbles:true}));
});
await page.waitForTimeout(50);
s = await getState();
ok('text 125: data-textSizePercent', s.textSizePercent==='125');
ok('text 125: fontSize', s.fontSize === '22.5px');
ok('text 125: localStorage', s.lsText==='125');
ok('text 125: value shown', (await pagePanel.locator('[data-text-size-value]').textContent())?.trim() === '125%');

// Text size 150%
await slider.evaluate((el) => { el.value='150'; el.dispatchEvent(new Event('input',{bubbles:true})); });
await page.waitForTimeout(50);
s = await getState();
ok('text 150: data-textSizePercent', s.textSizePercent==='150');
ok('text 150: fontSize', s.fontSize === '27px');

// Persist after reload
await page.reload({waitUntil:'networkidle'});
await page.waitForTimeout(100);
s = await getState();
ok('reload: theme persisted', s.lsTheme==='system');
ok('reload: contrast persisted off', s.lsContrast==='normal');
ok('reload: motion persisted full', s.lsMotion==='full');
ok('reload: text persisted 150', s.lsText==='150' && s.textSizePercent==='150');

// Set a mixed state, reload, verify
await pagePanel.locator('[data-theme-choice="dark"]').click();
await pagePanel.locator('[data-contrast-toggle]').check();
await pagePanel.locator('[data-motion-toggle]').check();
await slider.evaluate((el)=>{ el.value='115'; el.dispatchEvent(new Event('input',{bubbles:true})); });
await page.waitForTimeout(50);
await page.reload({waitUntil:'networkidle'});
await page.waitForTimeout(100);
s = await getState();
ok('reload2: dark', s.themeMode==='dark' && s.darkClass===true && s.lsTheme==='dark');
ok('reload2: contrast', s.contrastClass===true && s.lsContrast==='high');
ok('reload2: motion', s.reduceMotionClass===true && s.lsMotion==='reduce');
ok('reload2: text 115', s.textSizePercent==='115' && s.lsText==='115' && s.fontSize==='20.7px');

// Design gallery layout: 3 columns on desktop, 2 on mobile
const galleryColumns = async () => pagePanel.locator('.theme-gallery').evaluate((el) =>
  getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length
);
ok('gallery: 3 columns', await galleryColumns()===3);
await page.setViewportSize({width:390,height:844});
await page.waitForTimeout(100);
ok('gallery: 2 columns on mobile', await galleryColumns()===2);

// Slider ticks, preview width and reset border in light and dark, desktop and mobile
async function refinementChecks(label){
  const r = await pagePanel.evaluate((panel) => {
    const ticks = panel.querySelector('.text-size-ticks');
    const track = ticks.getBoundingClientRect();
    const preview = panel.querySelector('.settings-preview');
    const previewBlock = preview.parentElement;
    const blockStyle = getComputedStyle(previewBlock);
    const reset = panel.querySelector('[data-settings-reset]');
    const swatch = panel.querySelector('.theme-swatch');
    return {
      trackWidth: track.width,
      // Hidden ticks (e.g. the crowded middle label on narrow screens) are intentional.
      ticks: [...ticks.querySelectorAll('span')].map((el) => {
        const box = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || box.width === 0 || box.height === 0) return null;
        return { value: Number(el.textContent), center: box.left + box.width / 2 - track.left };
      }).filter(Boolean),
      previewWidth: preview.getBoundingClientRect().width,
      blockWidth: previewBlock.getBoundingClientRect().width - parseFloat(blockStyle.paddingLeft) - parseFloat(blockStyle.paddingRight),
      resetBorder: getComputedStyle(reset).borderColor,
      resetBorderWidth: getComputedStyle(reset).borderWidth,
      swatchBorder: getComputedStyle(swatch).borderColor,
    };
  });
  for (const t of r.ticks){
    const expected = ((t.value - 85) / 65) * r.trackWidth;
    ok(`${label}: tick ${t.value} at ${expected.toFixed(1)}px`, Math.abs(t.center - expected) < 1.5);
  }
  ok(`${label}: preview full width`, Math.abs(r.previewWidth - r.blockWidth) < 1.5);
  ok(`${label}: reset border subtle`, r.resetBorderWidth==='1px' && r.resetBorder===r.swatchBorder);
}
const contrastBefore = pagePanel.locator('[data-contrast-toggle]');
if (await contrastBefore.isChecked()) await contrastBefore.uncheck();
for (const mode of ['light','dark']){
  await pagePanel.locator(`[data-theme-choice="${mode}"]`).click();
  // Let the theme transition (border/background, ~180ms) settle before measuring.
  await page.waitForTimeout(350);
  for (const [width,height] of [[390,844],[1200,900]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(120);
    await refinementChecks(`${mode} ${width}px`);
  }
}

await browser.close();
server.close();

console.log(`\n${errors.length} failures`);
if (errors.length) { errors.forEach(e=>console.log(' - '+e)); process.exit(1); }
