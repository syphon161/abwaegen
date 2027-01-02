// CSS Coverage Check
// Sammelt alle Klassennamen aus dist/**/*.html und prüft, ob sie eine
// entsprechende CSS-Regel in dist/**/*.css haben. Schlägt fehl, wenn mehr
// als 80 statische Klassennamen ohne CSS-Regel sind. Klassen, die
// ausschließlich zur Laufzeit durch JavaScript umgeschaltet werden
// (Zustands- und Animationsklassen), haben keine eigene statische
// CSS-Regel und werden deshalb aus der Fehleranzahl ausgeklammert,
// separat aber aufgelistet.

import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.join(process.cwd(), 'dist');
const MAX_MISSING_CLASSES = 80;

// Klassen, die nur per JavaScript zur Laufzeit hinzugefuegt, entfernt oder
// umgeschaltet werden und deshalb keine eigene statische CSS-Regel besitzen.
// Das sind Zustands-, Animations-, Navigations- und Thema-Klassen. Sie sind
// kein CSS-Coverage-Problem und werden separat aufgelistet.
const RUNTIME_CLASSES = new Set([
  // Navigation / globale Zustande
  'dark', 'contrast', 'reduce-motion', 'more-open', 'nav-open', 'open',
  // Generische Zustands-Klassen (werden per classList.toggle gesetzt)
  'is-active', 'is-selected', 'is-visible', 'is-open', 'is-hidden',
  'is-current', 'is-muted', 'is-flash', 'is-outlined', 'is-dark-fill',
  'is-mobile-slide', 'row-highlight',
  // Swiper-Animationen (nur transient per JavaScript gesetzt)
  'sw-reveal-show', 'sw-anim-out-left', 'sw-anim-out-right', 'sw-anim-in',
  'sw-dragging', 'sw-hint-yes', 'sw-hint-no',
]);

function walk(dir, extensions) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(full);
    }
  }
  return files;
}

function extractHtmlClasses(html) {
  const classes = new Set();
  const classAttrRegex = /\bclass\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = classAttrRegex.exec(html)) !== null) {
    const classList = match[1].split(/\s+/);
    for (const cls of classList) {
      if (cls.trim()) {
        classes.add(cls.trim());
      }
    }
  }
  return classes;
}

function extractCssClasses(css) {
  const classes = new Set();
  const selectorRegex = /\.([a-zA-Z_][\w\\-]*(?:\\[\\w-]|[\w-])*)/g;
  let match;
  while ((match = selectorRegex.exec(css)) !== null) {
    classes.add(unescapeCssSelector(match[1]));
  }
  return classes;
}

function unescapeCssSelector(selector) {
  return selector.replace(/\\([:.\[\]\(\),#-])/g, '$1');
}

function hasCssMatch(htmlClass, cssClasses) {
  if (cssClasses.has(htmlClass)) {
    return true;
  }
  const unescaped = unescapeCssSelector(htmlClass);
  if (unescaped !== htmlClass && cssClasses.has(unescaped)) {
    return true;
  }
  for (const cssClass of cssClasses) {
    if (cssClass === htmlClass) return true;
    if (unescapeCssSelector(cssClass) === htmlClass) return true;
    if (unescapeCssSelector(cssClass) === unescapeCssSelector(htmlClass)) return true;
  }
  return false;
}

async function main() {
  console.log('=== CSS Coverage Check ===\n');
  if (!fs.existsSync(DIST_DIR)) {
    console.error('dist/ Verzeichnis existiert nicht. Build zuerst ausfuehren.');
    process.exit(1);
  }
  const htmlFiles = walk(DIST_DIR, ['.html']);
  console.log(`Gefunden ${htmlFiles.length} HTML-Dateien`);
  const htmlClasses = new Set();
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    for (const cls of extractHtmlClasses(html)) {
      htmlClasses.add(cls);
    }
  }
  console.log(`Gefunden ${htmlClasses.size} eindeutige Klassennamen im HTML`);
  const cssFiles = walk(DIST_DIR, ['.css']);
  console.log(`Gefunden ${cssFiles.length} CSS-Dateien`);
  const cssClasses = new Set();
  for (const file of cssFiles) {
    const css = fs.readFileSync(file, 'utf8');
    for (const cls of extractCssClasses(css)) {
      cssClasses.add(cls);
    }
  }
  console.log(`Gefunden ${cssClasses.size} eindeutige Klassenselektoren im CSS`);
  const missingClasses = [];
  const runtimeMissing = [];
  for (const htmlClass of htmlClasses) {
    if (RUNTIME_CLASSES.has(htmlClass)) {
      runtimeMissing.push(htmlClass);
      continue;
    }
    if (!hasCssMatch(htmlClass, cssClasses)) {
      missingClasses.push(htmlClass);
    }
  }
  console.log(`\nKlassen ohne CSS-Regeln (ohne Laufzeit-Klassen): ${missingClasses.length}`);
  if (runtimeMissing.length > 0) {
    console.log(`Laufzeit-Klassen (per JavaScript gesetzt, ignoriert): ${runtimeMissing.length}`);
  }
  if (missingClasses.length > 0) {
    console.log('\nFehlende statische Klassen (erste 50):');
    for (const cls of missingClasses.slice(0, 50)) {
      console.log(`  .${cls}`);
    }
    if (missingClasses.length > 50) {
      console.log(`  ... und ${missingClasses.length - 50} weitere`);
    }
  }
  if (missingClasses.length > MAX_MISSING_CLASSES) {
    console.error(
      `\nFEHLER: ${missingClasses.length} statische Klassen ohne CSS-Regeln ueberschreiten das Limit von ${MAX_MISSING_CLASSES}`,
    );
    process.exit(1);
  }
  console.log(`\nOK: ${missingClasses.length} fehlende statische Klassen innerhalb des Limits von ${MAX_MISSING_CLASSES}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Fehler:', err);
  process.exit(1);
});
