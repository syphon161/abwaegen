/**
 * Locale Parity Checker for politix
 * 
 * Prüft den i18n-status.json File statt Dateigleichheit und listet Lücken.
 * Erkennt "vollständig", "teilweise" und "nur Deutsch" Status pro Seite und Sprache.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const I18N_STATUS_FILE = path.join(ROOT, 'src', 'data', 'i18n-status.json');

async function main() {
  // Lade i18n-status.json
  let i18nStatusContent;
  try {
    i18nStatusContent = await fs.readFile(I18N_STATUS_FILE, 'utf8');
  } catch (err) {
    console.error(`Fehler: Kann ${I18N_STATUS_FILE} nicht lesen:`, err.message);
    process.exit(1);
  }

  const i18nStatus = JSON.parse(i18nStatusContent);
  
  // Alle Seiten aus i18n-status.json
  const pages = Object.keys(i18nStatus);
  
  const LOCALES = ['de', 'en', 'fr', 'tr', 'es', 'it', 'pl', 'pt'];
  
  console.log('=== Locale Parity Check (i18n-status.json) ===\n');
  
  let totalGapCount = 0;
  const gapDetails = [];
  
  // Jede Seite prüfen
  for (const dePage of pages) {
    const status = i18nStatus[dePage] || {};
    console.log(`Seite: ${dePage}`);
    
    let pageGapCount = 0;
    
    for (const locale of LOCALES) {
      const statusValue = status[locale] || 'vollständig';
      
      // Nur wenn nicht "vollständig", ist es eine Lücke
      if (statusValue !== 'vollständig') {
        pageGapCount++;
        totalGapCount++;
        gapDetails.push({
          page: dePage,
          locale,
          status: statusValue
        });
        
        const statusDisplay = statusValue === 'nur Deutsch' ? '⚠ NUR DEUTSCH' : '⚠ TEILWEISE';
        console.log(`  ⚠ ${locale}: ${statusDisplay} (Status: ${statusValue})`);
      } else {
        console.log(`  ✓ ${locale}: vollständig`);
      }
    }
    console.log();
  }
  
  // Zusammenfassung
  console.log('=== Zusammenfassung ===');
  console.log(`Seiten geprüft: ${pages.length}`);
  console.log(`Gesamtzahl der Sprach-Lücken: ${totalGapCount}`);
  console.log();
  
  // Nach Seite gruppieren
  const byPage = {};
  for (const detail of gapDetails) {
    if (!byPage[detail.page]) byPage[detail.page] = [];
    byPage[detail.page].push(detail);
  }
  
  for (const [page, gaps] of Object.entries(byPage)) {
    console.log(`${page}: ${gaps.length} Sprach(en) mit nicht-vollständigem Status`);
    for (const g of gaps) {
      console.log(`  - ${g.locale}: ${g.status}`);
    }
  }
  console.log();
  
  // Spezielle Hinweise
  console.log('=== Hinweise ===');
  
  const nurDeutschPages = pages.filter(dePage => {
    const status = i18nStatus[dePage];
    return Object.values(status).some(v => v === 'nur Deutsch');
  });
  
  const teilweisePages = pages.filter(dePage => {
    const status = i18nStatus[dePage];
    return Object.values(status).some(v => v === 'teilweise') && !nurDeutschPages.includes(dePage);
  });
  
  console.log(`Seiten mit "nur Deutsch"-Status (only German): ${nurDeutschPages.length}`);
  console.log(`Seiten mit "teilweise"-status (partial): ${teilweisePages.length}`);
  
  if (nurDeutschPages.length > 0) {
    console.log();
    console.log('Seiten, bei denen nur Deutsch verfügbar ist:');
    console.log('  Diese Sprachen werden im Sprachumschalter nicht angeboten;');
    console.log('  im UI wird oben ein Hinweis angezeigt:');
    console.log('  "Teile dieser Seite sind nur auf Deutsch verfügbar. Deutsch ist maßgeblich."');
    console.log('  Der Inhalt fällt zeilenweise auf Deutsch zurück, statt zu fehlen.');
    for (const p of nurDeutschPages) {
      console.log(`  - ${p}`);
    }
  }
  
  if (teilweisePages.length > 0) {
    console.log();
    console.log('Seiten mit "teilweise"-Status:');
    console.log('  Diese Sprachen werden im Sprachumschalter angeboten;');
    console.log('  im UI wird oben ein Hinweis angezeigt:');
    console.log('  "Teile dieser Seite sind nur auf Deutsch verfügbar. Deutsch ist maßgeblich."');
    console.log('  Der Inhalt fällt zeilenweise auf Deutsch zurück, statt zu fehlen.');
    for (const p of teilweisePages) {
      console.log(`  - ${p}`);
    }
  }
  
  // Exit code: dokumentierte Lücken sind kein Fehler, ungültige Statuswerte schon.
  const ALLOWED = ['vollständig', 'teilweise', 'nur Deutsch'];
  const invalid = gapDetails.filter((g) => !ALLOWED.includes(g.status));
  if (invalid.length > 0) {
    console.log(`\n✗ ${invalid.length} ungültige Statuswerte in i18n-status.json gefunden.`);
    process.exit(1);
  } else if (totalGapCount > 0) {
    console.log(`\n✓ ${totalGapCount} Sprach-Lücken, alle in i18n-status.json dokumentiert.`);
    process.exit(0);
  } else {
    console.log('\n✓ Alle Seiten sind für alle Sprachen vollständig übersetzt.');
    process.exit(0);
  }
}

main().catch((e) => {
  console.error('Fehler:', e?.message || e);
  process.exit(1);
});