/**
 * Automatic test for Swiper: checks all cards on faction/party names.
 * Ensures the "Blind-Prinzip" is respected: no faction names before answer. */
import path from 'node:path';
import fs from 'fs';

const ROOT = process.cwd();
const SWIPER_JSON = path.join(ROOT, 'src', 'data', 'swiper.json');

async function main() {
  console.log('=== Swiper Name Check ===\n');

  let swiperData;
  try {
    const raw = fs.readFileSync(SWIPER_JSON, 'utf8');
    swiperData = JSON.parse(raw);
  } catch (err) {
    console.error('Fehler:', err.message);
    process.exit(1);
  }

  const cards = swiperData.cards || [];
  const totalCards = cards.length;
  console.log(`Gesamtkarten: ${totalCards}\n`);

  let warnings = 0;
  const cardIssues = [];

  // Alle Begriffe werden gegen den kleingeschriebenen Text geprüft, daher
  // nur kleingeschriebene Formen. Deklinierte Formen wie "Grünen" oder
  // "Linken" sind über die Teilstrings "grüne" bzw. "linke" abgedeckt.
  const FORBIDDEN = ['cdu/csu', 'cdu-csu', 'cdu', 'csu', 'spd', 'grüne', 'gruene', 'linke', 'afd'];

  // Check each card for faction/party references in whatChanges and title
  for (let i = 0; i < totalCards; i++) {
    const c = cards[i];
    if (!c) continue;

    // Check whatChanges
    if (c.whatChanges && Array.isArray(c.whatChanges)) {
      for (const change of c.whatChanges) {
        const changeLower = String(change).toLowerCase();
        for (const term of FORBIDDEN) {
          if (changeLower.includes(term)) {
            warnings++;
            cardIssues.push(`Karte ${i}: Begriff "${term}" in whatChanges gefunden`);
            break; // only count once per card per check type
          }
        }
      }
    }

    // Check titleSimple
    if (c.titleSimple) {
      const titleLower = c.titleSimple.toLowerCase();
      for (const term of FORBIDDEN) {
        if (titleLower.includes(term)) {
          warnings++;
          cardIssues.push(`Karte ${i}: Begriff "${term}" in titleSimple gefunden`);
          break;
        }
      }
    }
  }

  console.log(`Warnungen: ${warnings}`);
  console.log('Karten mit möglichen Namenshinweisen:', cardIssues.length > 0 ? cardIssues.slice(0, 5).join(', ') + '...' : 'Keine');

  console.log('  Hinweis: Fraktionsdaten nach der Antwort (factions, pro, contra) sind vorgesehen.');

  if (warnings > 0) {
    console.error(`\n✗ ${warnings} mögliche(r) Fraktions- oder Parteiname(n) in den Vorab-Feldern titleSimple/whatChanges.`);
    process.exit(1);
  }

  console.log(`\n✓ Test bestanden: keine Namenshinweise in titleSimple/whatChanges (${totalCards} Karten).`);
  process.exit(0);
}

main();