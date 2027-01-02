/**
 * Zentrale Monogramm-Definitionen für Parteikacheln.
 *
 * EINE Datei für alle Darstellungen: Parteikacheln, Vergleich, Profil.
 * Verwendet offizielle Kurzbezeichnungen (wie im Logo) statt erfundener
 * Abkürzungen. Fehlt ein Eintrag, wird aus short/name gebildet.
 */

const MONOGRAMS = {
  'cdu-csu': 'CDU/CSU',
  'spd': 'SPD',
  'gruene': 'GRÜNE',
  'fdp': 'FDP',
  'linke': 'LINKE',
  'afd': 'AfD',
  'bsw': 'BSW',
  'freie-waehler': 'FW',
  'volt': 'VOLT',
  'tierschutzpartei': 'TIER',
  'die-partei': 'PARTEI',
  'oedp': 'ÖDP',
  'piraten': 'PIRAT',
  'die-heimat': 'HEIMAT',
  'dkp': 'DKP',
  'ssw': 'SSW',
  'bp': 'BP',
};

/**
 * Liefert das Monogramm für eine Party-ID.
 * Fallback: Erste 4 Zeichen von short oder name (großgeschrieben).
 * @param {Object} party - Partei-Objekt mit id, short, name
 * @returns {string}
 */
export function getPartyMonogram(party) {
  if (party?.id && MONOGRAMS[party.id]) return MONOGRAMS[party.id];
  const fallback = (party?.short || party?.name || '').trim();
  return fallback ? fallback.slice(0, 4).toUpperCase() : '';
}

/**
 * Liefert das Monogramm direkt für eine Party-ID (für Komponenten ohne ganzes Partei-Objekt).
 * @param {string} partyId
 * @returns {string}
 */
export function getPartyMonogramById(partyId) {
  if (partyId && MONOGRAMS[partyId]) return MONOGRAMS[partyId];
  return '';
}