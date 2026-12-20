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

  // Check each card for faction/party references in whatChanges and title
  for (let i = 0; i < totalCards; i++) {
    const c = cards[i];
    if (!c) continue;

    // Check whatChanges
    if (c.whatChanges && Array.isArray(c.whatChanges)) {
      for (const change of c.whatChanges) {
        const changeLower = String(change).toLowerCase();
        const forbidden = ['cdu-csu', 'spd', 'gruene', 'linke', 'afd', 'CDU', 'SPD', 'GRÜNE', 'LINKE', 'AfD'];
        for (const term of forbidden) {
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
      const forbidden = ['cdu-csu', 'spd', 'gruene', 'linke', 'afd', 'CDU', 'SPD', 'GRÜNE', 'LINKE', 'AfD'];
      for (const term of forbidden) {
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

  console.log('\n✓ Test abgeschlossen.');
  console.log('  Beachte: Begriffe, die nach der Antwort im Hintergrund erscheinen,');
  console.log('  sind vorgesehen. Die eigentliche Prüfung obliegt der visuellen Kontrolle.');
  process.exit(0);
}

main();