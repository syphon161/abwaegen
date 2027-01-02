/**
 * Zentrale Zuordnung von Party-IDs zu BTW-Ergebnis-Schlüsseln.
 *
 * Wird in parteien/[id].astro und vergleich.astro verwendet.
 */

export const BTW_KEY_MAP = {
  'cdu-csu': ['CDU/CSU'],
  'spd': ['SPD'],
  'gruene': ['Grüne'],
  'fdp': ['FDP'],
  'linke': ['Die Linke'],
  'afd': ['AfD'],
  'bsw': ['BSW'],
  'freie-waehler': ['Freie Wähler'],
  'volt': ['Volt'],
  'tierschutzpartei': ['Tierschutzpartei'],
  'die-partei': ['Die PARTEI'],
  'oedp': ['ÖDP'],
  'piraten': ['Piraten'],
  'die-heimat': ['Die Heimat'],
  'dkp': ['DKP'],
  'ssw': ['SSW'],
};

/**
 * Liefert die BTW-Schlüssel für eine Party-ID.
 * @param {string} partyId
 * @returns {string[]}
 */
export function getBtwKeys(partyId) {
  return BTW_KEY_MAP[partyId] || [];
}

/**
 * Berechnet den bundesweiten BTW-Zweitstimmenwert für eine Partei.
 * @param {string} partyId
 * @param {Object} btwData - btw2025.json Daten
 * @returns {number|null}
 */
export function getBtwNational(partyId, btwData) {
  if (partyId === 'cdu-csu') {
    const v = btwData.national?.['CDU/CSU'];
    return typeof v === 'number' ? v : null;
  }
  const keys = getBtwKeys(partyId);
  if (!keys.length) return null;
  let found = false;
  let sum = 0;
  for (const k of keys) {
    const v = btwData.national?.[k];
    if (typeof v === 'number') {
      found = true;
      sum += v;
    }
  }
  return found ? sum : null;
}

/**
 * Berechnet die BTW-Zweitstimmenwerte nach Bundesland für eine Partei.
 * @param {string} partyId
 * @param {Object} btwData - btw2025.json Daten
 * @returns {Array<{state: string, value: number|null}>}
 */
export function getBtwByState(partyId, btwData) {
  if (partyId === 'cdu-csu') {
    return (btwData.states || []).map(s => {
      const cdu = s.results?.CDU;
      const csu = s.results?.CSU;
      const has = (typeof cdu === 'number') || (typeof csu === 'number');
      return {
        state: s.name,
        value: has ? +(((typeof cdu === 'number' ? cdu : 0) + (typeof csu === 'number' ? csu : 0)).toFixed(1)) : null
      };
    });
  }
  const keys = getBtwKeys(partyId);
  if (!keys.length) return [];
  return (btwData.states || []).map(s => {
    let found = false;
    let sum = 0;
    for (const k of keys) {
      const v = (s.results || {})[k];
      if (typeof v === 'number') {
        found = true;
        sum += v;
      }
    }
    return { state: s.name, value: found ? +sum.toFixed(1) : null };
  });
}

/**
 * Berechnet alle BTW-Zweitstimmenwerte (national und nach Bundesland) für eine Partei.
 * @param {string} partyId
 * @param {Object} btwData - btw2025.json Daten
 * @returns {{national: number|null, byState: Array<{state: string, value: number|null}>}}
 */
export function getBtwResults(partyId, btwData) {
  return {
    national: getBtwNational(partyId, btwData),
    byState: getBtwByState(partyId, btwData),
  };
}

/**
 * Formatiert einen BTW-Wert für die Anzeige (mit Komma als Dezimaltrenner und %).
 * @param {number|null} value
 * @returns {string}
 */
export function formatBtwValue(value) {
  return typeof value === 'number' ? value.toFixed(1).replace('.', ',') + ' %' : 'keine Angabe';
}