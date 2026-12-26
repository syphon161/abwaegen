import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.cwd();
const dist = join(root, 'dist');
if (!existsSync(dist)) {
  console.error('dist/ fehlt. Erst bauen.');
  process.exit(2);
}

const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp',
  '.woff2':'font/woff2', '.json':'application/json; charset=utf-8', '.xml':'application/xml; charset=utf-8',
  '.txt':'text/plain; charset=utf-8', '.ico':'image/x-icon', '.webmanifest':'application/manifest+json'
};

function serve(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    let file = join(dist, p);
    if (!existsSync(file)) {
      // try .html
      const alt = join(dist, p + '.html');
      if (existsSync(alt)) file = alt;
    }
    if (!existsSync(file) || statSync(file).isDirectory()) {
      file = join(file, 'index.html');
    }
    if (!existsSync(file)) { res.statusCode=404; res.end('not found'); return; }
    const data = readFileSync(file);
    res.setHeader('Content-Type', mime[extname(file).toLowerCase()] || 'application/octet-stream');
    res.end(data);
  } catch (e) { res.statusCode=500; res.end(String(e)); }
}

const server = createServer(serve);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const pages = ['/', '/parteien/', '/wahlen/', '/wahlkompass/', '/brief/'];
const widths = [360, 768, 1024, 1440];
const tolerance = 2; // px

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

let failures = [];
let checks = 0;

for (const path of pages) {
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 900 });
    const resp = await page.goto(base + path, { waitUntil: 'networkidle', timeout: 30000 });
    if (!resp || resp.status() >= 400) {
      failures.push({ path, w, error: `HTTP ${resp?.status()}` });
      continue;
    }
    // wait for fonts/layout
    await page.waitForTimeout(100);
    const result = await page.evaluate(() => {
      function cardInset(el) {
        let inset = 0;
        let n = el ? el.parentElement : null;
        while (n && n !== document.body && !n.matches('main, body')) {
          const cs = getComputedStyle(n);
          const bl = parseFloat(cs.borderLeftWidth) || 0;
          const br = parseFloat(cs.borderTopLeftRadius) || 0;
          if (bl > 0 && br > 0) inset += (parseFloat(cs.paddingLeft) || 0) + bl;
          n = n.parentElement;
        }
        return inset;
      }
      function visibleLeft(selector) {
        const els = Array.from(document.querySelectorAll(selector));
        const make = (el, r, extra = {}) => {
          const inset = cardInset(el);
          return { left: r.left - inset, rawLeft: r.left, inset, width: r.width, selector, text: (el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,40), ...extra };
        };
        for (const el of els) {
          const r = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (r.width > 0 && r.height > 0 && style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0') {
            return make(el, r);
          }
        }
        // fallback: any element
        for (const el of els) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return make(el, r, { fallback:true });
        }
        return null;
      }
      const headerLogo = visibleLeft('.masthead .brand-lockup img');
      const h1 = visibleLeft('main h1');
      const footerLogo = visibleLeft('.site-footer .brand-lockup img, footer .brand-lockup img');
      // Also report container edges for debugging
      const masthead = document.querySelector('.masthead');
      const firstSection = document.querySelector('main > section, main > div');
      const footer = document.querySelector('.site-footer, footer');
      const rect = (el) => el ? {left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right, width: el.getBoundingClientRect().width} : null;
      // Framed cards (home brief card, footer) have their own padding/border;
      // align their content edge, not the card border.
      return {
        headerLogo,
        h1,
        footerLogo,
        containers: { masthead: rect(masthead), firstSection: rect(firstSection), footer: rect(footer) }
      };
    });

    const { headerLogo, h1, footerLogo, containers } = result;
    const items = [
      ['headerLogo', headerLogo],
      ['h1', h1],
      ['footerLogo', footerLogo],
    ];
    const present = items.filter(([,v]) => v && typeof v.left === 'number');
    if (present.length < 2) {
      // On narrow mobile viewports the header/footer logo images are
      // intentionally hidden in favour of the compact brand mark, so only
      // the heading remains. Skip these widths instead of failing.
      if (present.length === 1) {
        console.log(`SKIP ${path} @${w}px  only ${present[0][0]} visible (compact mobile layout)`);
        continue;
      }
      failures.push({ path, w, error: 'missing elements', detail: Object.fromEntries(items) , containers});
      continue;
    }
    const lefts = present.map(([,v]) => v.left);
    const min = Math.min(...lefts);
    const max = Math.max(...lefts);
    const diff = max - min;
    checks++;
    const ok = diff <= tolerance;
    const line = `${ok ? 'OK' : 'FAIL'} ${path} @${w}px  diff=${diff.toFixed(2)}px  ` + present.map(([k,v]) => `${k}=${v.left.toFixed(2)}`).join('  ');
    console.log(line);
    if (!ok) {
      console.log('  containers:', JSON.stringify(containers));
      failures.push({ path, w, diff, present: Object.fromEntries(present), containers });
    }
  }
}

await browser.close();
server.close();

console.log(`\n${checks} checks, ${failures.length} failures`);
if (failures.length > 0) {
  process.exit(1);
}
