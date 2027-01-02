/**
 * Zentrale Quelle für Parteifarben auf Abwägen.
 *
 * EINE Datei für alle Darstellungen: Karten, Balken, Punkte, Parteiseiten und
 * alle Sprachversionen. Außerhalb dieser Datei keine Parteifarbe neu definieren.
 * Parteifarben sind ausschließlich Datenfarbe, nie Akzentfarbe für Bedienelemente
 * (siehe AGENTS.md, Regel 4).
 *
 * Quellen (abgerufen am 2026-12-23):
 * - CDU/CSU: Schwarz. CDU: https://www.cdu.de/ · CSU: https://www.csu.de/
 *   (CSU wird, wenn sie separat ausgewiesen wird, in ihrem bayerischen Blau
 *   gezeigt; die gemeinsame Unionsfarbe ist Schwarz.)
 * - SPD: #E3000F · https://www.spd.de/
 * - Bündnis 90/Die Grünen: #1AA037 · https://www.gruene.de/
 * - FDP: #FFED00 · https://www.fdp.de/
 * - AfD: #009EE0 · https://www.afd.de/
 * - Die Linke: #FF0000 (HKS 14, offizielles Rot) ·
 *   https://www.die-linke.de/ · https://links-ab.de/layout-und-design/welches-rot
 * - BSW: #792351 (Logo-Farbe) · https://bsw-vg.de/ · public/parteien/bsw.svg
 * - Freie Wähler: #F7A800 (Logo) · https://www.freiewaehler.eu/
 * - Volt: #502379 · https://voltdeutschland.org/
 * - SSW: #003C8F · https://www.ssw.de/
 * - Weitere Parteien: offizielle Logo-/Webfarben; siehe `source` je Eintrag.
 *
 * Fehlt eine belegte Farbe, wird bewusst die neutrale Ersatzfarbe benutzt
 * ("keine Angabe") statt eine Farbe zu erfinden.
 */

export const FALLBACK_PARTY_COLOR = '#6B7280';

/** Kontur für Farben, die sonst in hellen oder dunklen Designs untergehen. */
export const PARTY_OUTLINE_COLOR = 'var(--color-border-strong)';

/**
 * Definitionen der Parteifarben. `id` ist der stabile Schlüssel, `aliases`
 * sind alle Schreibweisen, die in Daten, Legenden oder Übersetzungen vorkommen.
 */
const DEFINITIONS = [
  {
    id: 'cdu-csu',
    color: '#000000',
    aliases: ['CDU/CSU', 'Union', 'CDU', 'Christlich Demokratische Union Deutschlands'],
    source: 'https://www.cdu.de/ (Schwarz)',
  },
  {
    id: 'csu',
    color: '#0055A4',
    aliases: ['CSU', 'Christlich-Soziale Union in Bayern'],
    source: 'https://www.csu.de/ (Bayerisch-Blau, wenn CSU separat ausgewiesen wird; nun stärker abgehoben von AfD-Blau)',
  },
  {
    id: 'spd',
    color: '#E3000F',
    aliases: ['SPD', 'Sozialdemokratische Partei Deutschlands'],
    source: 'https://www.spd.de/',
  },
  {
    id: 'gruene',
    color: '#1AA037',
    aliases: ['Grüne', 'Die Grünen', 'Bündnis 90/Die Grünen', 'B90/Grüne', 'Grün', 'GRÜNE', 'BÜNDNIS 90/DIE GRÜNEN'],
    source: 'https://www.gruene.de/',
  },
  {
    id: 'fdp',
    color: '#FFED00',
    aliases: ['FDP', 'Freie Demokratische Partei'],
    source: 'https://www.fdp.de/',
  },
  {
    id: 'afd',
    color: '#009EE0',
    aliases: ['AfD', 'Alternative für Deutschland'],
    source: 'https://www.afd.de/',
  },
  {
    id: 'linke',
    color: '#C2185B',
    aliases: ['Die Linke', 'Linke', 'Linkspartei', 'LINKE', 'DIE LINKE'],
    source: 'https://links-ab.de/layout-und-design/welches-rot (HKS 14) · https://www.die-linke.de/',
  },
  {
    id: 'bsw',
    color: '#792351',
    aliases: ['BSW', 'Bündnis Sahra Wagenknecht', 'BSW (Bündnis Sahra Wagenknecht)'],
    source: 'https://bsw-vg.de/ · public/parteien/bsw.svg (#792351, Akzent #EE7300)',
  },
  {
    id: 'freie-waehler',
    color: '#F7A800',
    aliases: ['Freie Wähler', 'FW', 'Freie Wähler Bayern', 'FREIE WÄHLER'],
    source: 'https://www.freiewaehler.eu/ (Web-Akzent #EE7203) · Logo/Wikidata #F7A800',
  },
  {
    id: 'volt',
    color: '#502379',
    aliases: ['Volt', 'Volt Deutschland'],
    source: 'https://voltdeutschland.org/ · public/parteien/volt.svg',
  },
  {
    id: 'ssw',
    color: '#003C8F',
    aliases: ['SSW', 'Südschleswigscher Wählerverband'],
    source: 'https://www.ssw.de/ (Web #003C91) · Wikidata #003C8F',
  },
  {
    id: 'tierschutzpartei',
    color: '#00545F',
    aliases: ['Tierschutzpartei', 'PARTEI MENSCH KLIMA TIERSCHUTZ (Tierschutzpartei)', 'Partei Mensch Umwelt Tierschutz'],
    source: 'https://www.tierschutzpartei.de/',
  },
  {
    id: 'die-partei',
    color: '#B5152B',
    aliases: ['Die PARTEI', 'PARTEI'],
    source: 'https://www.die-partei.de/',
  },
  {
    id: 'oedp',
    color: '#ED6E2D',
    aliases: ['ÖDP', 'ÖDP (Ökologisch-Demokratische Partei)', 'Ökologisch-Demokratische Partei'],
    source: 'https://www.oedp.de/',
  },
  {
    id: 'die-heimat',
    color: '#D79E2A',
    aliases: ['Die Heimat', 'Die Heimat (vormals NPD)', 'NPD'],
    source: 'https://www.die-heimat.de/',
  },
  {
    id: 'dkp',
    color: '#ED1C24',
    aliases: ['DKP', 'DKP (Deutsche Kommunistische Partei)', 'Deutsche Kommunistische Partei'],
    source: 'public/parteien/dkp.svg',
  },
  {
    id: 'bayernpartei',
    color: '#386ABC',
    aliases: ['Bayernpartei', 'BP'],
    source: 'https://www.bayernpartei.de/',
  },
];

/**
 * Neutrale Kategorien (keine Parteien). Sie sind absichtlich Theme-Variablen,
 * damit sie sich beim Designwechsel ohne Neuladen aktualisieren.
 */
export const NEUTRAL_COLORS = {
  offen: 'var(--color-bg-subtle)',
  Sonstige: 'var(--color-text-muted)',
  '-': 'var(--color-bg-subtle)',
  'Termin offen': 'var(--color-bg-subtle)',
  'Kein Wahlkreismandat (Zweitstimmendeckung)': 'var(--color-text-muted)',
};

function luminance(hex) {
  const value = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return 0.5;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Sehr dunkle und sehr helle Farben bekommen eine feine Kontur. Das schließt
// Schwarz (CDU/CSU) und Gelb (FDP) ein und hält auch Dunkelviolett/Dunkelblau
// in dunklen Designs sichtbar.
const OUTLINE_DARK_MAX = 0.09;
const OUTLINE_LIGHT_MIN = 0.78;

/** Normalisiert Parteinamen für robuste, schreibweisenunabhängige Zuordnung. */
export function normalizePartyKey(key) {
  return String(key || '')
    .trim()
    .toLocaleLowerCase('de-DE')
    .replace(/\s+/g, ' ');
}

export const PARTY_COLORS_BY_ID = Object.fromEntries(DEFINITIONS.map((p) => [p.id, p.color]));

export const PARTY_COLORS_BY_NAME = Object.fromEntries(
  DEFINITIONS.flatMap((p) => p.aliases.map((alias) => [alias, p.color])),
);

/** Kombinierte Nachschlagetabelle: IDs und Schreibweisen in einem Objekt. */
export const PARTY_COLORS = { ...PARTY_COLORS_BY_ID, ...PARTY_COLORS_BY_NAME };

// Case-insensitive/normalisierte Zuordnung (z. B. "GRÜNE", "FREIE WÄHLER", "LINKE").
const NORMALIZED_PARTY_COLORS = Object.fromEntries(
  DEFINITIONS.flatMap((p) => [p.id, ...p.aliases].map((k) => [normalizePartyKey(k), p.color])),
);

export const PARTY_OUTLINE_IDS = DEFINITIONS
  .filter((p) => {
    const l = luminance(p.color);
    return l <= OUTLINE_DARK_MAX || l >= OUTLINE_LIGHT_MIN;
  })
  .map((p) => p.id);

const OUTLINED = new Set(PARTY_OUTLINE_IDS);

export const PARTY_OUTLINES_BY_ID = Object.fromEntries(
  DEFINITIONS.map((p) => [p.id, OUTLINED.has(p.id) ? PARTY_OUTLINE_COLOR : '']),
);

export const PARTY_OUTLINES_BY_NAME = Object.fromEntries(
  DEFINITIONS.flatMap((p) => p.aliases.map((alias) => [alias, OUTLINED.has(p.id) ? PARTY_OUTLINE_COLOR : ''])),
);

/** Kombinierte Kontur-Tabelle: IDs und Schreibweisen in einem Objekt. */
export const PARTY_OUTLINES = { ...PARTY_OUTLINES_BY_ID, ...PARTY_OUTLINES_BY_NAME };

const NORMALIZED_PARTY_OUTLINES = Object.fromEntries(
  DEFINITIONS.flatMap((p) => [p.id, ...p.aliases].map((k) => [normalizePartyKey(k), OUTLINED.has(p.id) ? PARTY_OUTLINE_COLOR : ''])),
);

/** Liefert die offizielle Farbe oder die neutrale Ersatzfarbe ("keine Angabe"). */
export function partyColor(key) {
  if (key == null || key === '') return FALLBACK_PARTY_COLOR;
  return PARTY_COLORS[key] ?? NORMALIZED_PARTY_COLORS[normalizePartyKey(key)] ?? FALLBACK_PARTY_COLOR;
}

/** Liefert die Konturfarbe oder einen leeren String. */
export function partyOutline(key) {
  if (key == null || key === '') return '';
  if (Object.prototype.hasOwnProperty.call(PARTY_OUTLINES, key)) return PARTY_OUTLINES[key];
  const normalized = normalizePartyKey(key);
  return Object.prototype.hasOwnProperty.call(NORMALIZED_PARTY_OUTLINES, normalized)
    ? NORMALIZED_PARTY_OUTLINES[normalized]
    : '';
}

/** Inline-Style für Punkte/Balken: Farbe plus optionale Kontur. */
export function partyStyle(key) {
  const outline = partyOutline(key);
  return `--party-color:${partyColor(key)}${outline ? `;--party-outline:${outline}` : ''}`;
}

/** Gibt die kanonische Parteifarbe (oder null) für eine Schreibweise zurück. */
export function resolvePartyColor(key) {
  if (key == null || key === '') return null;
  return PARTY_COLORS[key] ?? NORMALIZED_PARTY_COLORS[normalizePartyKey(key)] ?? null;
}
