import fs from 'fs';
import path from 'path';
import { PurgeCSS } from 'purgecss';
import { transform } from 'lightningcss';

const DIST = 'dist';

function walk(d) {
  let out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(DIST);
const content = files
  .filter((f) => f.endsWith('.html') || f.endsWith('.js') || f.endsWith('.mjs'))
  .map((f) => ({ raw: fs.readFileSync(f, 'utf8'), extension: path.extname(f).slice(1) }));

const cssFile = path.join(DIST, 'styles.css');
if (!fs.existsSync(cssFile)) {
  console.log('styles.css: not present in dist (skipped)');
} else {
const css = fs.readFileSync(cssFile, 'utf8');

const purge = await new PurgeCSS().purge({
  content,
  css: [{ raw: css, name: 'styles.css' }],
  safelist: {
    standard: [
      'dark', 'contrast', 'open', 'is-visible', 'reveal-ready', 'will-animate',
      'is-active', 'active', 'hidden', 'no-dim'
    ],
    greedy: [
      /^lang-menu/, /^page-/, /^state-/
    ],
    deep: [],
    variables: true,
    keyframes: true,
    fontFace: true,
  },

});

let out = purge[0]?.css || css;
const min = transform({ filename: 'styles.css', code: Buffer.from(out), minify: true });
if (min.warnings?.length) console.log('css warnings', min.warnings.length);
fs.writeFileSync(cssFile, min.code);
console.log(`styles.css: ${css.length} / ${min.code.length} bytes`);
}

// Remove unused legacy JS
const appJs = path.join(DIST, 'app.js');
if (fs.existsSync(appJs)) {
  const app = fs.readFileSync(appJs, 'utf8');
  // only remove if it is the known unused legacy theme toggler
  if (app.includes("document.querySelector(\"#theme\")") && app.includes("abwaegen-theme")) {
    fs.unlinkSync(appJs);
    console.log('removed unused dist/app.js');
  } else {
    console.log('kept dist/app.js (unexpected content)');
  }
}

// Minify sw.js in dist
const sw = path.join(DIST, 'sw.js');
if (fs.existsSync(sw)) {
  const before = fs.readFileSync(sw, 'utf8');
  // simple safe minify via esbuild if available through npx not practical here; use lightningcss not for JS.
  // do lightweight minification: remove comments and collapse whitespace
  let m = before
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\n)\s*\/\/.*$/gm, '$1')
    .replace(/\n\s+/g, '\n')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim() + '\n';
  if (m.length < before.length) {
    fs.writeFileSync(sw, m, 'utf8');
    console.log(`sw.js: ${before.length} / ${m.length} bytes`);
  } else {
    console.log(`sw.js: ${before.length} (unchanged)`);
  }
}
