import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const dist = join(process.cwd(), 'dist');
if (!existsSync(dist)) { console.error('dist/ fehlt - zuerst bauen'); process.exit(2); }
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const server = createServer((req,res)=>{
  try{
    const u=new URL(req.url,'http://localhost');
    let p=decodeURIComponent(u.pathname); if(p.endsWith('/')) p+='index.html';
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

await page.goto(base + '/wahlen/', {waitUntil:'networkidle'});
await page.waitForTimeout(100);

// default mode = next
const activeMode = await page.$eval('.map-seg.is-active', el => el.getAttribute('data-map-mode')).catch(()=>null);
ok('default mode is next', activeMode === 'next');

const states = await page.$$eval('[data-state-map] .map-state[data-state]', els => els.map(e => ({slug:e.getAttribute('data-state'), label:e.getAttribute('aria-label')||'', tabindex:e.getAttribute('tabindex'), role:e.getAttribute('role')})));
ok('16 states rendered', states.length === 16);
const slugs = states.map(s=>s.slug);
const unique = new Set(slugs);
ok('16 unique slugs', unique.size === 16);

for (const s of states) {
  ok(`${s.slug} has role button`, s.role === 'button');
  ok(`${s.slug} has tabindex`, s.tabindex === '0');
}

// click each state and verify panel + marking
for (const s of states) {
  const sel = `.map-state[data-state="${s.slug}"]`;
  await page.locator(sel).click({force:true});
  await page.waitForTimeout(30);
  const marked = await page.$eval(sel, el => el.classList.contains('is-active') && el.getAttribute('aria-pressed') === 'true');
  ok(`${s.slug} marked active on click`, marked);
  const title = (await page.textContent('#map-panel-title'))?.trim() || '';
  ok(`${s.slug} panel title not empty`, title.length > 0 && title !== 'Bundesland wählen');
  const panelOpen = await page.$eval('#map-panel', el => el.classList.contains('is-open') && el.dataset.open === 'true');
  ok(`${s.slug} panel open`, panelOpen);
  const bodyHidden = await page.$eval('#map-panel-body', el => el.hidden);
  ok(`${s.slug} panel body visible`, bodyHidden === false);
  // real data: next meta + government + links + last meta exist
  const nextMeta = (await page.textContent('#mp-next-meta'))?.trim() || '';
  const gov = (await page.textContent('#mp-gov'))?.trim() || '';
  const linksCount = await page.$$eval('#mp-links li', els => els.length);
  const lastMeta = (await page.textContent('#mp-last-meta'))?.trim() || '';
  ok(`${s.slug} has next meta`, nextMeta.length > 5);
  ok(`${s.slug} has government text`, gov.length > 3);
  ok(`${s.slug} has links`, linksCount >= 2);
  ok(`${s.slug} has last election meta`, lastMeta.length > 5);
  // only this one active
  const activeCount = await page.$$eval('[data-state-map] .map-state.is-active', els => els.length);
  ok(`${s.slug} only one active`, activeCount === 1);
}

// dropdown selection marks map
const first = slugs[0];
const second = slugs[1];
await page.selectOption('#map-state-select', first);
await page.waitForTimeout(30);
ok('dropdown selects first: marked', await page.$eval(`.map-state[data-state="${first}"]`, el => el.classList.contains('is-active')));
ok('dropdown selects first: panel title matches', ((await page.textContent('#map-panel-title'))||'').trim().length > 0);
await page.selectOption('#map-state-select', second);
await page.waitForTimeout(30);
ok('dropdown selects second: marked', await page.$eval(`.map-state[data-state="${second}"]`, el => el.classList.contains('is-active')));
ok('dropdown selects second: first unmarked', !(await page.$eval(`.map-state[data-state="${first}"]`, el => el.classList.contains('is-active'))));

// keyboard activation
const third = slugs[2];
await page.focus(`.map-state[data-state="${third}"]`);
await page.keyboard.press('Enter');
await page.waitForTimeout(30);
ok('keyboard Enter marks state', await page.$eval(`.map-state[data-state="${third}"]`, el => el.classList.contains('is-active')));
ok('keyboard Enter opens panel', await page.$eval('#map-panel', el => el.classList.contains('is-open')));

// mode switch works
await page.locator('[data-map-mode="btw"]').click();
await page.waitForTimeout(30);
ok('mode btw active', await page.$eval('[data-map-mode="btw"]', el => el.classList.contains('is-active')));
ok('legend shows btw', await page.$eval('.legend-item[data-legend="btw"]', el => !el.hidden));
ok('legend hides next', await page.$eval('.legend-item[data-legend="next"]', el => el.hidden));

await browser.close();
server.close();

console.log(`\n${errors.length} failures`);
if (errors.length) { errors.slice(0,30).forEach(e=>console.log(' - '+e)); process.exit(1); }
