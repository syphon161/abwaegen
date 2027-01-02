/**
 * Zentrale Zuordnung von Parteinamen zu stabilen IDs.
 *
 * Verwendet in: parteien.astro, parteien/[id].astro, wahlkompass, vergleich.
 * Eine einzige Quelle für alle Schreibweisen, die in Daten, Legenden oder
 * Übersetzungen vorkommen. Wird nicht für Anzeigefarben genutzt (dafür
 * party-colors.mjs).
 */

const PARTY_ALIASES = {
  'cdu-csu': ['cdu', 'csu', 'cdu/csu'],
  'spd': ['spd'],
  'gruene': ['gruene', 'grune', 'grne', 'b90/gruene', 'b90/grune', 'buendnis 90/die gruenen', 'bundnis 90/die grunen', 'die gruenen', 'die grunen', 'bündnis 90/die grünen'],
  'fdp': ['fdp'],
  'linke': ['die linke', 'dielinke', 'linke'],
  'afd': ['afd'],
  'bsw': ['bsw'],
  'freie-waehler': ['freie waehler', 'freie wahler', 'fw', 'freie wähler'],
  'tierschutzpartei': ['tierschutzpartei', 'tierschutz'],
  'volt': ['volt', 'volt deutschland'],
  'oedp': ['oedp', 'odp', 'ödp'],
  'piraten': ['piraten', 'piratenpartei'],
  'die-partei': ['die partei'],
  'bp': ['bp', 'bayernpartei'],
  'ssw': ['ssw', 'südschleswigscher wählerverband', 'suedschleswigscher waehlerverband'],
  'die-heimat': ['die heimat', 'npd'],
  'dkp': ['dkp'],
};

/** Normalisiert einen Parteinamen für robusten Vergleich. */
export function normalizePartyName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/'/g, '')
    .replace(/[^a-z0-9\/ ]/g, '');
}

/**
 * Prüft, ob ein angezeigter Parteiname zur angegebenen stabilen ID passt.
 * @param {string} partyName - Name wie er in den Daten steht (z. B. "CDU", "Bündnis 90/Die Grünen")
 * @param {string} partyId - Stabile ID (z. B. "cdu-csu", "gruene")
 * @returns {boolean}
 */
export function partyMatch(partyName, partyId) {
  const normalized = normalizePartyName(partyName);
  const aliases = PARTY_ALIASES[partyId] || [partyId];
  return aliases.some(alias => normalized === alias || normalized.replace(/[^a-z0-9\/ ]/g, '') === alias);
}

/**
 * Liefert alle Aliase für eine Party-ID (für Debugging/Tests).
 * @param {string} partyId
 * @returns {string[]}
 */
export function getPartyAliases(partyId) {
  return PARTY_ALIASES[partyId] || [partyId];
}