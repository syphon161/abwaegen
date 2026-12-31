import { PARTY_COLORS, PARTY_OUTLINES } from './src/lib/party-colors.mjs';

const testNames = ['CDU/CSU', 'CSU', 'SPD', 'Grüne', 'AfD', 'Linke', 'FDP', 'BSW', 'Freie Wähler', 'Volt', 'SSW'];
for (const name of testNames) {
  const color = PARTY_COLORS[name] || 'NOT FOUND';
  const outline = PARTY_OUTLINES[name] || 'NOT FOUND';
  console.log(name + ': color=' + color + ', outline=\"' + outline + '\"');
}
