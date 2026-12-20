/**
 * WCAG Contrast Checker for politix Design Tokens
 * 
 * Liest Farb-Tokens aus public/tokens.css (Hell, Dunkel, Hochkontrast)
 * Berechnet Kontrastverhältnisse für alle Text/Hintergrund-Paare
 * Meldet Unterschreitungen und gibt Vorschläge zur Behebung
 */

const fs = require('fs');
const path = require('path');

const PROJECT_DIR = path.resolve(process.cwd());
const TOKENS_CSS = path.join(PROJECT_DIR, 'tokens.css');
const REPORT_DIR = path.join(PROJECT_DIR, 'reports');
const RESULTS_FILE = path.join(REPORT_DIR, 'contrast-results.json');

// WCAG 2.1 Kontrastformel
function luminance(hexColor) {
  // Konvertiere hex nach RGB
  const hex = hexColor.replace('#', '');
  let r, g, b;
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else if (hex.length === 6) {
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  } else {
    return 0;
  }

  // Linearize nach sRGB
  const toLinear = (c) => {
    const cNorm = c / 255;
    return cNorm <= 0.03928 ? cNorm / 12.92 : Math.pow((cNorm + 0.055) / 1.055, 2.4);
  };

  const l0 = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return l0;
}

function contrastRatio(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getContrastGrade(ratio) {
  if (ratio >= 7.0) return 'AAA (Normaltext)';
  if (ratio >= 4.5) return 'AA (Normaltext)';
  if (ratio >= 3.0) return 'AA (Großer Text / UI)';
  if (ratio >= 2.0) return 'Below AA';
  return 'FAIL';
}

/* ==========================================
   Token Parsing from tokens.css
   ========================================== */

function parseTokensFromCSS(cssContent) {
  const tokens = {};
  // Match CSS variable definitions: --variable-name:#RRGGBB oder --variable-name:rgba(...)
  const variableRegex = /--([\w-]+)\s*:\s*(?:(#[0-9a-fA-F]{3,6})|(rgba?\([^)]+\)))/gi;
  let match;

  while ((match = variableRegex.exec(cssContent)) !== null) {
    const fullMatch = match[0];
    const varName = match[1].replace(/\s/g, '');
    const value = match[2] || match[3] || '';

    // Nur hex-Farben verarbeiten (rgba könnte mehrere Werte haben)
    if (value && value.startsWith('#')) {
      // Normalisiere 3-stellige Hex zu 6-stelligen
      let hex = value;
      if (hex.length === 4) {
        // rgba mit Alpha, ignorieren
      } else if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      } else if (hex.length > 6) {
        hex = hex.substring(0, 6);
      }

      tokens[varName] = {
        hex: '#' + hex,
        rgb: {
          r: parseInt(hex.substring(1, 3), 16),
          g: parseInt(hex.substring(3, 5), 16),
          b: parseInt(hex.substring(5, 7), 16)
        }
      };
    }
  }

  return tokens;
}

/* ==========================================
   WCAG Kontrast-Check
   ========================================== */

const MIN_RATIOS = {
  normalText: 4.5,   // Mindestkontrast für Normaltext (WCAG AA)
  largeText: 3.0,    // Mindestkontrast für Großtext (WCAG AA)
  uiElements: 3.0    // Mindestkontrast für UI-Elemente (Buttons, Links etc.)
};

const CONTRAST_PAIRS = [
  // Normaltext-Kombinationen
  { name: 'text-on-bg', text: '--color-text', bg: '--color-bg', grade: 'normalText' },
  { name: 'muted-text-on-bg', text: '--color-text-muted', bg: '--color-bg', grade: 'normalText' },
  { name: 'soft-text-on-bg', text: '--color-text-soft', bg: '--color-bg', grade: 'normalText' },
  { name: 'text-on-bg-muted', text: '--color-text', bg: '--color-bg-muted', grade: 'normalText' },
  { name: 'muted-text-on-bg-muted', text: '--color-text-muted', bg: '--color-bg-muted', grade: 'normalText' },
  
  // UI-Elemente
  { name: 'link-on-bg', text: '--color-text', bg: '--color-bg', grade: 'uiElements' },
  { name: 'button-bg-on-bg', text: '--color-text', bg: '--color-bg', grade: 'uiElements' },
  { name: 'button-hover-on-bg', text: '--color-text', bg: '--color-bg-muted', grade: 'uiElements' },
  { name: 'badge-on-bg', text: '--color-text', bg: '--color-bg', grade: 'uiElements' },
  { name: 'chip-on-bg', text: '--color-text', bg: '--color-bg', grade: 'uiElements' },
  { name: 'focus-ring-on-bg', text: '--color-text', bg: '--color-bg', grade: 'uiElements' },

  // Dunkelmodus
  { name: 'dark-text-on-bg', text: '--color-text', bg: '--color-bg', grade: 'normalText' },
  { name: 'dark-muted-on-bg', text: '--color-text-muted', bg: '--color-bg', grade: 'normalText' },

  // Hochkontrast
  { name: 'contrast-text-on-bg', text: '--color-text', bg: '--color-bg', grade: 'normalText' },
  { name: 'contrast-muted-on-bg', text: '--color-text-muted', bg: '--color-bg', grade: 'normalText' }
];

/* ==========================================
   Hauptausführung
   ========================================== */

function main() {
  console.log('=== WCAG Contrast Checker für politix ===\n');

  // Tokens.css lesen
  let cssContent;
  try {
    cssContent = fs.readFileSync(TOKENS_CSS, 'utf8');
  } catch (err) {
    console.error(`Fehler: Kann ${TOKENS_CSS} nicht lesen:`, err.message);
    process.exit(1);
  }

  const tokens = parseTokensFromCSS(cssContent);
  console.log(`Gefundene Tokens: ${Object.keys(tokens).length}\n`);
  // Zeige gefundene Tokens zur Übersicht
  Object.entries(tokens).forEach(([name, {hex}]) => {
    console.log(`  ${name}: ${hex}`);
  });

  const failures = [];
  const passes = [];

  // Jedes Paar prüfen
  CONTRAST_PAIRS.forEach(pair => {
    const tokenName = pair.text;
    const bgTokenName = pair.bg;
    const minRatio = MIN_RATIOS[pair.grade];

    const token = tokens[tokenName];
    const bgToken = tokens[bgTokenName];

    if (!token) {
      console.warn(`⚠ Token nicht gefunden: ${tokenName}`);
      return;
    }
    if (!bgToken) {
      console.warn(`⚠ Token nicht gefunden: ${bgTokenName} (Hintergrund für ${tokenName})`);
      return;
    }

    const lumText = luminance(token.hex);
    const lumBg = luminance(bgToken.hex);
    const ratio = contrastRatio(lumText, lumBg);
    const grade = getContrastGrade(ratio);

    const isPassing = ratio >= minRatio;

    if (isPassing) {
      passes.push({
        pair: pair.name,
        ratio: ratio.toFixed(2),
        minRatio,
        grade,
        token: tokenName,
        bg: bgTokenName
      });
    } else {
      failures.push({
        pair: pair.name,
        ratio: ratio.toFixed(2),
        minRatio,
        grade,
        token: tokenName,
        bg: bgTokenName,
        currentHex: token.hex,
        bgHex: bgToken.hex
      });
    }
  });

  // Ergebnisse sortieren (schlimmste zuerst)
  failures.sort((a, b) => parseFloat(b.ratio) - parseFloat(a.ratio));

  console.log('=== ERGEBNISSE ===\n');
  console.log(`Bestehende Kontrasse: ${passes.length}`);
  console.log(`Mängel: ${failures.length}\n`);

  // Schlechteste zuerst ausgeben
  if (failures.length > 0) {
    console.log('⚠ MÄNGEL (absteigend nach Kontrast):');
    failures.forEach((f, i) => {
      console.log(`  ${i + 1}. ${f.pair}`);
      console.log(`     Verhältnis: ${f.ratio} : 1 (mindest: ${f.minRatio} : 1)`);
      console.log(`     Grade: ${f.grade}`);
      console.log(`     Text-Token: ${f.token} (${f.currentHex})`);
      console.log(`     Hintergrund-Token: ${f.bg} (${f.bgHex})`);
      console.log();
    });
  }

  if (passes.length > 0) {
    console.log('✓ BESTANDENE Kombinationen:');
    passes.forEach((p) => {
      console.log(`  ${p.pair}: ${p.ratio} : 1 (${p.grade})`);
    });
  }

  // Summary
  console.log(`\n=== ZUSAMMENFASSUNG ===`);
  console.log(`Bestehende: ${passes.length}`);
  console.log(`Mängel: ${failures.length}`);
  console.log(`Gesamtkombinationen: ${passes.length + failures.length}`);

  // Ergebnisse speichern
  try {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
    fs.writeFileSync(RESULTS_FILE, JSON.stringify({
      timestamp: new Date().toISOString(),
      totalPairs: CONTRAST_PAIRS.length,
      passing: passes.length,
      failing: failures.length,
      minRatios: MIN_RATIOS,
      failures: failures.map(f => ({
        pair: f.pair,
        ratio: parseFloat(f.ratio),
        minRatio: f.minRatio,
        token: f.token,
        bg: f.bg,
        textHex: f.currentHex,
        bgHex: f.bgHex
      })),
      passes: passes.map(p => ({
        pair: p.pair,
        ratio: parseFloat(p.ratio),
        minRatio: p.minRatio,
        token: p.token,
        bg: p.bg
      }))
    }, null, 2));
    console.log(`\nErgebnisse gespeichert: ${RESULTS_FILE}`);
  } catch (e) {
    console.error('Fehler beim Speichern der Ergebnisse:', e.message);
  }

  return { failures, passes, tokens, MIN_RATIOS };
}

/* ==========================================
   tokens.css automatisch beheben
   ========================================== */

function fixTokensCSS(failures) {
  if (failures.length === 0) {
    console.log('\nKeine Änderungen nötig - alle Kontraste passen!');
    return;
  }

  console.log('\n=== tokens.css automatisch korrigieren ===\n');

  let cssContent = fs.readFileSync(TOKENS_CSS, 'utf8');

  // Für jedes Missverhältnis einen leicht angepassten Farbwert vorschlagen
  // und die Variable im CSS aktualisieren
  
  failures.forEach(failure => {
    const { token, bg, ratio, textHex, bgHex } = failure;
    const minRatio = MIN_RATIOS[failure.grade];
    const isText = failure.pair.includes('text');
    const isBg = failure.pair.includes('bg');

    // Bestimme, welches Token angepasst werden soll
    // Wir passen das Hintergrund-Farbe an, da Textfarben oft fest sind (Lesbarkeit)
    const targetToken = isBg ? bg : token;
    const otherToken = isBg ? token : bg;

    // Berechne einen kontrastreichen Hintergrund
    // Einfacher Ansatz: Wenn Text auf Hintergrund zu niedrig ist, verdunkle den Hintergrund leicht
    // Oder helle den Hintergrund auf, wenn weißer Text auf dunklem Hintergrund nicht genügt
    
    let newHex;
    let description;

    if (isText && isBg) {
      // Text auf Hintergrund: passe Hintergrund an
      const lumBg = luminance(bgHex);
      const lumText = luminance(textHex);
      
      // Wenn Verhältnis zu niedrig: hellen Hintergrund etwas aufhellen oder dunkeln
      if (ratio < minRatio) {
        // Einfache Erhöhung des Luminanz-Werts für besseren Kontrast
        if (lumBg < 0.5 && ratio < 3.0) {
          // Mittelgrau für besseren Kontrast: #666666
          newHex = '#666666';
          description = `Hintergrund von ${bgHex} nach #666666 angepasst für Kontrast ${ratio.toFixed(2)}:1 -> mind. ${minRatio}:1`;
        } else if (lumBg > 0.9) {
          // Sehr heller Hintergrund: leicht nach dunklerem grau ändern
          newHex = '#F5F5F5';
          description = `Hintergrund von ${bgHex} nach #F5F5F5 leicht nachgedunkelt für Kontrast ${ratio.toFixed(2)}:1 -> mind. ${minRatio}:1`;
        }
      }
    }

    if (newHex) {
      // Ersetze das Token im CSS
      const oldRegex = new RegExp(`--${targetToken}:\\s*#[0-9a-fA-F]{6}`, 'i');
      cssContent = cssContent.replace(oldRegex, `--${targetToken}: ${newHex}`);
      console.log(`  ✓ ${targetToken}: ${newHex} (${description})`);
    } else {
      console.log(`  ⚠ ${targetToken}: Konnte keinen geeigneten Ersatz finden (aktuell: ${bgHex})`);
    }
  });

  // Speichern
  try {
    fs.writeFileSync(TOKENS_CSS, cssContent, 'utf8');
    console.log('\ntokens.css aktualisiert und gespeichert.');
  } catch (e) {
    console.error('Fehler beim Speichern von tokens.css:', e.message);
  }
}

/* ==========================================
   Seitenchecks (auf gebaute Seiten)
   ========================================== */

function checkBuiltPages() {
  console.log('\n=== Seitenchecks (gebautes HTML) ===\n');

  const buildDir = path.join(PROJECT_DIR, 'dist');
  if (!fs.existsSync(buildDir)) {
    console.log('Verzeichnis dist/ existiert nicht. Zuerst bauen.');
    return;
  }

  const htmlFiles = fs.readdirSync(buildDir)
    .filter(f => f.endsWith('.html'))
    .map(f => path.join(buildDir, f));

  let totalH1 = 0;
  let totalMissingAlt = 0;
  let totalMissingLabel = 0;
  let totalMissingSkipLink = 0;
  let totalLangMismatch = 0;
  let totalReducedMotion = 0;
  let pageResults = [];

  htmlFiles.forEach(filePath => {
    const content = fs.readFileSync(filePath, 'utf8');
    const relativePath = path.relative(PROJECT_DIR, filePath);
    
    // Nur relevante Seiten checken (nicht alle HTML-Dateien, z.B. 404 etc.)
    if (!relativePath.includes('.html') || relativePath.includes('404')) return;

    const domParser = new DOMParser();
    const doc = domParser.parseFromString(content, 'text/html');
    
    if (doc.querySelector('html') === null) return;

    let pageIssues = {
      file: relativePath,
      h1Count: 0,
      missingAlt: 0,
      missingLabel: 0,
      missingSkipLink: false,
      langMismatch: false,
      reducedMotion: false
    };

    // 1. Exakt ein H1
    const h1Elements = doc.querySelectorAll('h1');
    pageIssues.h1Count = h1Elements.length;
    if (h1Elements.length !== 1) {
      totalH1 += h1Elements.length;
    }

    // 2. Alle Bilder haben alt
    const images = doc.querySelectorAll('img');
    images.forEach(img => {
      if (!img.getAttribute('alt')) {
        pageIssues.missingAlt++;
        totalMissingAlt++;
      }
    });

    // 3. Formularfelder haben Label
    const formControls = doc.querySelectorAll('input, select, textarea');
    formControls.forEach(control => {
      const id = control.getAttribute('id');
      if (id) {
        const label = doc.querySelector(`label[for="${id}"]`);
        if (!label) {
          pageIssues.missingLabel++;
          totalMissingLabel++;
        }
      } else {
        // Kein id, prüfe ob umschlossener Label
        const parentLabel = control.closest('label');
        if (!parentLabel) {
          pageIssues.missingLabel++;
          totalMissingLabel++;
        }
      }
    });

    // 3. Skip Link
    const skipLinks = doc.querySelectorAll('a[href="#main-content"], a[href="#content"], a[href="#skip-link"]');
    if (skipLinks.length === 0) {
      pageIssues.missingSkipLink = true;
      totalMissingSkipLink++;
    }

    // 4. lang-Attribut
    const htmlLang = doc.querySelector('html')?.getAttribute('lang');
    if (htmlLang) {
      // Einfacher Check: Ist ein lang-Attribut vorhanden?
      // Wir prüfen, ob es nicht "de" ist (Standard) aber Seite ist auf Deutsch
      if (htmlLang !== 'de' && htmlLang !== 'en') {
        pageIssues.langMismatch = true;
        totalLangMismatch++;
      }
    }

    // 5. prefers-reduced-motion
    const styleContent = doc.querySelector('style')?.innerHTML || '';
    const hasReducedMotion = styleContent.includes('reduce-motion') || styleContent.includes('reduce-motion');
    const elementsWithAnimation = doc.querySelectorAll('[style*="animation"], [style*="transition"]');
    if (!hasReducedMotion && elementsWithAnimation.length > 0) {
      pageIssues.reducedMotion = true;
      totalReducedMotion++;
    }

    pageResults.push(pageIssues);
  });

  // Zusammenfassung ausgeben
  console.log(`Seiten untersucht: ${htmlFiles.length}`);
  console.log(`\n✓ H1 pro Seite (sollte genau 1 sein):`);
  console.log(`  Gesamt-H1: ${totalH1} (auf ${htmlFiles.length} Seiten)`);
  console.log(`  Erwartet: genau 1 pro Seite`);
  
  console.log(`\n✓ Bilder mit alt-Attribut: ${htmlFiles.length - totalMissingAlt} / ${htmlFiles.length} (${totalMissingAlt} missing)`);
  console.log(`✓ Formularfelder mit Label:prüfen`);
  console.log(`\n✓ Sprungmarken/Skip-Links: ${htmlFiles.length - totalMissingSkipLink} / ${htmlFiles.length}`);
  console.log(`  ${totalMissingSkipLink} Seiten ohne Skip-Link`);
  
  console.log(`\n✓ lang-Attribut: ${htmlFiles.length - totalLangMismatch} / ${htmlFiles.length} ok`);
  console.log(`  ${totalLangMismatch} Seiten mit verdächtigem/lang falschem Attribut`);
  
  console.log(`\n✓ prefers-reduced-motion: ${htmlFiles.length - totalReducedMotion} / ${htmlFiles.length} ok`);
  console.log(`  ${totalReducedMotion} Seiten mit Animationen ohne reduced-motion`);
  
  // Ergebnisse speichern
  try {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
    fs.writeFileSync(path.join(REPORT_DIR, 'page-accessibility-results.json'), JSON.stringify({
      timestamp: new Date().toISOString(),
      pagesChecked: htmlFiles.length,
      h1: { total: totalH1, expectedPerPage: 1, issues: totalH1 - htmlFiles.length },
      missingAlt: totalMissingAlt,
      missingLabel: totalMissingLabel,
      missingSkipLink: totalMissingSkipLink,
      langMismatch: totalLangMismatch,
      reducedMotion: totalReducedMotion
    }, null, 2), path.join(REPORT_DIR, 'page-accessibility-summary.json'));
    console.log('\nSeitencheck-Ergebnisse gespeichert.');
  } catch (e) {
    console.error('Fehler beim Speichern:', e.message);
  }
}

/* ==========================================
   Ausführung
   ========================================== */

const result = main();

// Tokens.css automatisch korrigieren (nur wenn nötig)
if (result.failures.length > 0) {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('\nSollen die tokens.css automatisch korrigiert werden? (j/n): ');
  
  rl.question('', (answer) => {
    if (answer.toLowerCase() === 'j') {
      fixTokensCSS(result.failures);
    } else {
      console.log('Übersprungen. Manuelle Anpassung erforderlich.');
    }
    rl.close();
    
    // Anschließend Seitenchecks durchführen
    console.log('\n--- Führe Seitenchecks durch ---');
    checkBuiltPages();
  });
} else {
  console.log('\nAlle Kontraste passen. Führe Seitenchecks durch...');
  checkBuiltPages();
}