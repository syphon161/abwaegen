/**
 * WCAG-Kontrast- und Seitencheck f├╝r Abw├ñgen
 *
 * - Liest die Farb-Tokens aus src/tokens.css (dem Quell-Token-File),
 *   getrennt nach Theme-Bl├Âcken (hell, dunkel, Hochkontrast, Hochkontrast + dunkel).
 * - Berechnet die Kontrastverh├ñltnisse f├╝r Text/Hintergrund-Paare.
 * - Pr├╝ft das gebaute HTML in dist/ auf grundlegende Barrierefreiheit.
 * - Schreibt Ergebnisse nach reports/.
 *
 * Exit-Code 1 nur bei echten Kontrast-M├ñngeln.
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_DIR = path.resolve(process.cwd());
const TOKENS_CSS = path.join(PROJECT_DIR, 'src', 'tokens.css');
const REPORT_DIR = path.join(PROJECT_DIR, 'reports');
const RESULTS_FILE = path.join(REPORT_DIR, 'contrast-results.json');
const PAGE_RESULTS_FILE = path.join(REPORT_DIR, 'page-accessibility-summary.json');

/* ==========================================
   Farb-Hilfsfunktionen
   ========================================== */

function normalizeHex(value) {
  let hex = String(value || '').replace('#', '');
  if (hex.length === 8) hex = hex.slice(0, 6); // Alpha ignorieren
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  if (hex.length !== 6 || !/^[0-9a-f]{6}$/i.test(hex)) return null;
  return '#' + hex;
}

function luminance(hexColor) {
  const hex = normalizeHex(hexColor);
  if (!hex) return 0;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i + 1, i + 3), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function gradeFor(ratio) {
  if (ratio >= 7.0) return 'AAA (Normaltext)';
  if (ratio >= 4.5) return 'AA (Normaltext)';
  if (ratio >= 3.0) return 'AA (Gro├ƒer Text / UI)';
  if (ratio >= 2.0) return 'Below AA';
  return 'FAIL';
}

/* ==========================================
   Token-Parsing
   ========================================== */

function parseBlock(cssContent, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cssContent.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}'));
  const tokens = {};
  if (!match) return tokens;
  for (const m of match[1].matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b/g)) {
    const hex = normalizeHex(m[2]);
    if (hex) tokens['--' + m[1]] = hex;
  }
  return tokens;
}

const THEMES = [
  { name: 'Hell', blocks: [':root'] },
  { name: 'Dunkel', blocks: [':root', 'html.dark'] },
  { name: 'Hochkontrast', blocks: [':root', 'html.contrast'] },
  { name: 'Hochkontrast dunkel', blocks: [':root', 'html.dark', 'html.contrast', 'html.dark.contrast'] },
];

const CONTRAST_PAIRS = [
  { text: '--color-text', bg: '--color-bg', min: 4.5 },
  { text: '--color-text-muted', bg: '--color-bg', min: 4.5 },
  { text: '--color-text-soft', bg: '--color-bg', min: 4.5 },
  { text: '--color-text', bg: '--color-bg-muted', min: 4.5 },
  { text: '--color-text-muted', bg: '--color-bg-muted', min: 4.5 },
  { text: '--color-text', bg: '--color-surface', min: 4.5 },
  { text: '--color-text-muted', bg: '--color-surface', min: 4.5 },
  { text: '--color-primary', bg: '--color-bg', min: 4.5 },
  { text: '--color-primary', bg: '--color-surface', min: 4.5 },
  { text: '--color-focus', bg: '--color-bg', min: 3.0 },
];

function checkContrast() {
  const cssContent = fs.readFileSync(TOKENS_CSS, 'utf8');
  const passes = [];
  const failures = [];
  const themeTokens = {};

  for (const theme of THEMES) {
    const tokens = {};
    for (const block of theme.blocks) Object.assign(tokens, parseBlock(cssContent, block));
    themeTokens[theme.name] = tokens;

    for (const pair of CONTRAST_PAIRS) {
      const fg = tokens[pair.text];
      const bg = tokens[pair.bg];
      if (!fg || !bg) {
        failures.push({
          theme: theme.name,
          pair: `${pair.text} auf ${pair.bg}`,
          reason: `Token fehlt (${!fg ? pair.text : pair.bg})`,
        });
        continue;
      }
      const ratio = contrastRatio(fg, bg);
      const entry = {
        theme: theme.name,
        pair: `${pair.text} auf ${pair.bg}`,
        ratio: ratio.toFixed(2),
        min: pair.min,
        grade: gradeFor(ratio),
        textHex: fg,
        bgHex: bg,
      };
      if (ratio >= pair.min) passes.push(entry);
      else failures.push(entry);
    }
  }

  console.log('=== WCAG-Kontrastcheck ===\n');
  for (const theme of THEMES) {
    console.log(`${theme.name}: ${Object.keys(themeTokens[theme.name]).length} Tokens`);
  }

  if (failures.length > 0) {
    console.log('\nÔÜá M├ñngel:');
    for (const failure of failures) {
      console.log(`  ${failure.theme}: ${failure.pair}`);
      if (failure.ratio) {
        console.log(`    ${failure.ratio}:1 (mindestens ${failure.min}:1, ${failure.grade})`);
        console.log(`    Text ${failure.textHex}, Hintergrund ${failure.bgHex}`);
      } else {
        console.log(`    ${failure.reason}`);
      }
    }
  }

  console.log(`\nBestanden: ${passes.length}, M├ñngel: ${failures.length}, Paare pro Theme: ${CONTRAST_PAIRS.length * THEMES.length}`);

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  fs.writeFileSync(
    RESULTS_FILE,
    JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        themes: themeTokens,
        passing: passes.length,
        failing: failures.length,
        failures,
        passes,
      },
      null,
      2,
    ),
    'utf8',
  );
  console.log(`Ergebnisse gespeichert: ${path.relative(PROJECT_DIR, RESULTS_FILE)}`);

  return failures.length === 0;
}

/* ==========================================
   Seitenchecks (regex-basiert, ohne DOM-Abh├ñngigkeit)
   ========================================== */

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function countMatches(value, regex) {
  return (value.match(regex) || []).length;
}

function checkPages() {
  console.log('\n=== Seitenchecks (dist/) ===\n');
  const buildDir = path.join(PROJECT_DIR, 'dist');
  if (!fs.existsSync(buildDir)) {
    console.log('dist/ existiert nicht, Pr├╝fung wird ├╝bersprungen.');
    return 0;
  }

  const files = walkHtml(buildDir);
  const summary = {
    pagesChecked: files.length,
    multipleH1: [],
    missingAlt: [],
    missingLabel: [],
    missingSkipLink: [],
    langMismatch: [],
    animationWithoutReducedMotion: [],
  };

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(PROJECT_DIR, file).replace(/\\/g, '/');
    const isRedirect = /http-equiv="refresh"/i.test(html);
    const h1Count = countMatches(html, /<h1\b/gi);
    if (!isRedirect && h1Count !== 1) summary.multipleH1.push({ file: rel, h1Count });

    const labelsFor = new Set(
      [...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map((m) => m[1]),
    );
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      if (!/\balt\s*=/i.test(m[0])) summary.missingAlt.push(rel);
    }
    for (const m of html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)) {
      const tag = m[0];
      if (/type="hidden"/i.test(tag)) continue;
      const id = tag.match(/\bid="([^"]+)"/i)?.[1];
      const hasAria = /\baria-label(ledby)?\s*=/i.test(tag);
      const before = html.slice(Math.max(0, m.index - 400), m.index);
      const insideLabel = before.lastIndexOf('<label') > before.lastIndexOf('</label>');
      if (!hasAria && !(id && labelsFor.has(id)) && !insideLabel) summary.missingLabel.push(rel);
    }
    if (/class="[^"]*\bmasthead\b/.test(html) && !/href="#(main|main-content|content|skip-link)"/i.test(html)) {
      summary.missingSkipLink.push(rel);
    }

    const lang = html.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1];
    if (lang && !/^(de|en|fr|tr|es|it|pl|pt)$/.test(lang)) summary.langMismatch.push({ file: rel, lang });

    const hasReducedMotion = /prefers-reduced-motion/i.test(html);
    const hasAnimation = /style="[^"]*(animation|transition)/i.test(html) || /@keyframes/i.test(html);
    if (hasAnimation && !hasReducedMotion) summary.animationWithoutReducedMotion.push(rel);
  }

  const unique = (arr) => new Set(arr).size;
  console.log(`Seiten gepr├╝ft: ${summary.pagesChecked}`);
  console.log(`  Seiten ohne genau ein H1: ${summary.multipleH1.length}`);
  console.log(`  Bilder ohne alt-Attribut: ${summary.missingAlt.length}`);
  console.log(`  Formularfelder ohne Label: ${summary.missingLabel.length}`);
  console.log(`  Seiten ohne Skip-Link: ${unique(summary.missingSkipLink)}`);
  console.log(`  Unbekannte lang-Attribute: ${summary.langMismatch.length}`);
  console.log(`  Animationen ohne prefers-reduced-motion: ${unique(summary.animationWithoutReducedMotion)}`);

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  fs.writeFileSync(PAGE_RESULTS_FILE, JSON.stringify({ timestamp: new Date().toISOString(), ...summary }, null, 2), 'utf8');
  console.log(`Ergebnisse gespeichert: ${path.relative(PROJECT_DIR, PAGE_RESULTS_FILE)}`);

  // Die Seitenpruefungen sind Teil des Test-Gates: Befunde muessen den
  // Exit-Code beeinflussen, sonst faellt ein A11y-Regression nicht auf.
  const problemCount =
    summary.multipleH1.length +
    summary.missingAlt.length +
    summary.missingLabel.length +
    summary.missingSkipLink.length +
    summary.langMismatch.length +
    summary.animationWithoutReducedMotion.length;
  if (problemCount > 0) {
    console.error(`Seitencheck: ${problemCount} Befund(e) in ${summary.pagesChecked} Seiten.`);
  }
  return problemCount;
}

/* ==========================================
   Ausf├╝hrung
   ========================================== */

const contrastOk = checkContrast();
const pageProblems = checkPages();
process.exit(contrastOk && pageProblems === 0 ? 0 : 1);
