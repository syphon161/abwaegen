import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

function parseCspFromHeadersFile(text) {
  // Cloudflare Pages _headers format: "/*" then indented "Header-Name: value"
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let inGlobal = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inGlobal) break; // end of global block
      continue;
    }
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      inGlobal = trimmed === '/*';
      continue;
    }
    if (inGlobal) {
      const m = trimmed.match(/^Content-Security-Policy\s*:\s*(.+)$/i);
      if (m) return m[1].trim();
    }
  }
  return null;
}

async function loadCsp() {
  for (const rel of ['dist/_headers', 'public/_headers']) {
    try {
      const text = await readFile(path.join(root, rel), 'utf8');
      const csp = parseCspFromHeadersFile(text);
      if (csp) return { csp, source: rel };
    } catch {
      // try next
    }
  }
  throw new Error('Konnte Content-Security-Policy nicht aus dist/_headers oder public/_headers lesen.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function safeResolve(requestPath) {
  const decoded = decodeURIComponent(requestPath.split('?')[0].split('#')[0]);
  const normalized = path.posix.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '');
  const rel = normalized.replace(/^\/+/, '');
  const full = path.resolve(distDir, rel);
  if (!full.startsWith(distDir)) return null;
  return full;
}

async function serveFile(filePath) {
  try {
    const s = await stat(filePath);
    if (s.isDirectory()) {
      return serveFile(path.join(filePath, 'index.html'));
    }
    const body = await readFile(filePath);
    return { status: 200, body, type: MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' };
  } catch {
    return null;
  }
}

async function startServer(csp) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    let filePath = safeResolve(url.pathname);
    if (!filePath) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    let result = await serveFile(filePath);
    // try .html fallback for clean URLs
    if (!result && !path.extname(filePath)) {
      result = await serveFile(filePath + '.html');
    }
    if (!result) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(result.status, {
      'content-type': result.type,
      'content-security-policy': csp,
      'cache-control': 'no-store',
    });
    res.end(result.body);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return { server, origin: `http://127.0.0.1:${port}` };
}

function isCspConsoleMessage(text) {
  const t = String(text || '');
  return /content security policy|refused to (load|apply|execute|connect|frame|inline|eval)|violates the following/i.test(t);
}

async function checkPage(page, route) {
  const errors = {
    pageErrors: [],
    cspViolations: [],
    consoleCsp: [],
    emptyLegendPoints: [],
    emptyResultBars: [],
  };

  page.on('pageerror', (err) => {
    errors.pageErrors.push(String(err?.stack || err));
  });
  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error' || msg.type() === 'warning') {
      if (isCspConsoleMessage(text)) {
        errors.consoleCsp.push(`[${msg.type()}] ${text}`);
      }
    }
  });

  await page.addInitScript(() => {
    window.__cspViolations = [];
    window.addEventListener('securitypolicyviolation', (e) => {
      try {
        window.__cspViolations.push({
          violatedDirective: e.violatedDirective,
          effectiveDirective: e.effectiveDirective,
          blockedURI: e.blockedURI,
          sourceFile: e.sourceFile,
          lineNumber: e.lineNumber,
          sample: e.sample,
        });
      } catch {
        window.__cspViolations.push({ violatedDirective: String(e.violatedDirective || 'unknown') });
      }
    });
  });

  const response = await page.goto(route, { waitUntil: 'load', timeout: 30000 });
  const status = response ? response.status() : 0;
  if (status !== 200) {
    throw new Error(`${route}: unerwarteter HTTP-Status ${status}`);
  }

  // Give client-side rendering a moment to settle (charts/bars are rendered by JS).
  await page.waitForTimeout(1000);
  // Also wait for fonts/images to settle a bit where supported.
  try {
    await page.waitForLoadState('networkidle', { timeout: 5000 });
  } catch {
    // networkidle can be flaky with long-lived connections; ignore.
  }
  await page.waitForTimeout(300);

  const cspViolations = await page.evaluate(() => window.__cspViolations || []);
  errors.cspViolations.push(...cspViolations.map((v) => JSON.stringify(v)));

  const domIssues = await page.evaluate(() => {
    const emptyLegendPoints = [];
    const emptyResultBars = [];

    const legendItems = Array.from(document.querySelectorAll('.legend-item, .lp-map-legend-item'));
    for (const item of legendItems) {
      const style = window.getComputedStyle(item);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && item.getClientRects().length > 0;
      // Ignore intentionally hidden legend entries (e.g. toggled dataset modes).
      if (!visible) continue;
      const text = (item.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) {
        emptyLegendPoints.push({
          reason: 'legend item has no text',
          html: item.outerHTML.slice(0, 200),
        });
      }
      // legend-item should contain a dot; lp-map-legend-item should contain a swatch
      const dot = item.querySelector('.dot, .lp-map-swatch, [class*="swatch"]');
      if (!dot) {
        emptyLegendPoints.push({
          reason: 'legend item missing dot/swatch',
          html: item.outerHTML.slice(0, 200),
        });
      }
    }

    // Legend containers that are visible but ended up with zero visible items.
    const legendContainers = Array.from(document.querySelectorAll('.map-legend, .lp-map-legend'));
    for (const container of legendContainers) {
      const style = window.getComputedStyle(container);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && container.getClientRects().length > 0;
      if (!visible) continue;
      const items = Array.from(container.querySelectorAll('.legend-item, .lp-map-legend-item')).filter((el) => {
        const s = window.getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length > 0;
      });
      if (items.length === 0) {
        emptyLegendPoints.push({
          reason: 'visible legend container has no legend items',
          html: container.outerHTML.slice(0, 200),
        });
      }
    }

    // Result bars: rendered mini-bar rows must have a non-empty label/value and a fill with width > 0.
    const barRows = Array.from(document.querySelectorAll('.mini-bar-row'));
    for (const row of barRows) {
      const style = window.getComputedStyle(row);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && row.getClientRects().length > 0;
      if (!visible) continue;
      const label = (row.querySelector('.mini-bar-label')?.textContent || '').replace(/\s+/g, ' ').trim();
      const value = (row.querySelector('.mini-bar-val')?.textContent || '').replace(/\s+/g, ' ').trim();
      const track = row.querySelector('.mini-bar-track');
      const fill = track ? track.querySelector('i, span, [style*="width"]') : null;
      if (!label) emptyResultBars.push({ reason: 'bar row has empty label', html: row.outerHTML.slice(0, 300) });
      if (!value) emptyResultBars.push({ reason: 'bar row has empty value', html: row.outerHTML.slice(0, 300) });
      if (!track) {
        emptyResultBars.push({ reason: 'bar row missing track', html: row.outerHTML.slice(0, 300) });
        continue;
      }
      if (!fill) {
        emptyResultBars.push({ reason: 'bar track has no fill element', html: row.outerHTML.slice(0, 300) });
        continue;
      }
      const widthStyle = (fill.getAttribute('style') || '');
      const m = widthStyle.match(/width\s*:\s*([0-9.]+)%/i);
      const pct = m ? Number(m[1]) : NaN;
      if (!Number.isFinite(pct) || pct <= 0) {
        // fall back to computed width
        const fillWidth = fill.getBoundingClientRect().width;
        const trackWidth = track.getBoundingClientRect().width;
        if (!(fillWidth > 0 && trackWidth > 0)) {
          emptyResultBars.push({ reason: 'bar fill has zero width', html: row.outerHTML.slice(0, 300), widthStyle });
        }
      }
    }

    // A visible mini-bars container with no rows is suspicious (empty result rendering).
    const barContainers = Array.from(document.querySelectorAll('.mini-bars'));
    for (const container of barContainers) {
      const style = window.getComputedStyle(container);
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && container.getClientRects().length > 0;
      if (!visible) continue;
      const rows = Array.from(container.querySelectorAll('.mini-bar-row')).filter((el) => {
        const s = window.getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length > 0;
      });
      // If the container is meant to show results, it should have rows.
      // Allow explicit "no data" text as a non-bar state, but not a silently empty container.
      const text = (container.textContent || '').replace(/\s+/g, ' ').trim();
      if (rows.length === 0 && !text) {
        emptyResultBars.push({ reason: 'visible mini-bars container is empty', html: container.outerHTML.slice(0, 300) });
      }
    }

    return { emptyLegendPoints, emptyResultBars };
  });

  errors.emptyLegendPoints.push(...domIssues.emptyLegendPoints);
  errors.emptyResultBars.push(...domIssues.emptyResultBars);
  return errors;
}

function formatIssue(route, label, items) {
  if (!items.length) return [];
  return [`[${route}] ${label}:`, ...items.map((it) => `  - ${typeof it === 'string' ? it : JSON.stringify(it)}`)];
}

async function main() {
  try {
    const distStat = await stat(distDir);
    if (!distStat.isDirectory()) throw new Error('not a directory');
  } catch {
    throw new Error(`dist/ nicht gefunden unter ${distDir}. Bitte zuerst bauen (z. B. npm run build).`);
  }

  const { csp, source } = await loadCsp();
  console.log(`CSP geladen aus ${source}`);
  console.log(`CSP: ${csp}`);

  const { server, origin } = await startServer(csp);
  let browser;
  const failures = [];

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      locale: 'de-DE',
    });

    const routes = ['/', '/wahlen/', '/parteien/', '/vergleich/'];
    for (const route of routes) {
      const page = await context.newPage();
      console.log(`Prüfe ${route} ...`);
      try {
        const result = await checkPage(page, origin + route);
        failures.push(...formatIssue(route, 'CSP-Verletzungen (securitypolicyviolation)', result.cspViolations));
        failures.push(...formatIssue(route, 'CSP-Verletzungen (Konsole)', result.consoleCsp));
        failures.push(...formatIssue(route, 'Seitenfehler (pageerror)', result.pageErrors));
        failures.push(...formatIssue(route, 'Leere Legendenpunkte', result.emptyLegendPoints));
        failures.push(...formatIssue(route, 'Leere Ergebnisbalken', result.emptyResultBars));
        const ok = result.cspViolations.length === 0 && result.consoleCsp.length === 0 && result.pageErrors.length === 0 && result.emptyLegendPoints.length === 0 && result.emptyResultBars.length === 0;
        console.log(`  ${ok ? 'OK' : 'FEHLER'}`);
      } finally {
        await page.close();
      }
    }

    await context.close();
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((resolve) => server.close(resolve));
  }

  if (failures.length > 0) {
    console.error('\nVisual Smoke Test fehlgeschlagen:');
    for (const line of failures) console.error(line);
    process.exit(1);
  }

  console.log('\nVisual Smoke Test bestanden.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
