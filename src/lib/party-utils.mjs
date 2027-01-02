/**
 * Zentrale Hilfsfunktionen für Parteidaten.
 * Vermeidet Duplikate zwischen Seiten und hält Logik an einer Stelle.
 */

// Einmalige Definition der Monogramme (Kurzzeichen für Logos/Kacheln)
export const PARTY_MONOGRAMS = {
  "cdu-csu": "CDU/CSU",
  "spd": "SPD",
  "gruene": "GRÜNE",
  "fdp": "FDP",
  "linke": "LINKE",
  "afd": "AfD",
  "bsw": "BSW",
  "freie-waehler": "FW",
  "volt": "VOLT",
  "tierschutzpartei": "TIER",
  "die-partei": "PARTEI",
  "oedp": "ÖDP",
  "die-heimat": "HEIMAT",
  "dkp": "DKP",
  "ssw": "SSW",
};

/** Liefert das Monogramm für eine ParteiiD. */
export function getMonogram(partyId, fallbackShort, fallbackName) {
  return PARTY_MONOGRAMS[partyId] || (fallbackShort || fallbackName || "").trim().toUpperCase();
}

/**
 * Normalisiert einen Parteinamen für robusten Vergleich.
 * Entfernt Umlaute, Sonderzeichen, macht lowercase.
 */
function normalizePartyName(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/'/g, "")
    .replace(/[^a-z0-9\/ ]/g, "");
}

/**
 * Mapping von ParteiiDs auf alle bekannten Schreibweisen in Wahldaten.
 * Wird für `partyMatch` und BTW-Lookup verwendet.
 */
export const PARTY_NAME_ALIASES = {
  "spd": ["spd"],
  "cdu-csu": ["cdu", "csu", "cdu/csu"],
  "gruene": [
    "gruene", "grune", "grne",
    "b90/gruene", "b90/grune",
    "buendnis 90/die gruenen", "bundnis 90/die grunen",
    "die gruenen", "die grunen",
    "bündnis 90/die grünen"
  ],
  "fdp": ["fdp"],
  "linke": ["die linke", "dielinke", "linke"],
  "afd": ["afd"],
  "bsw": ["bsw"],
  "freie-waehler": ["freie waehler", "freie wahler", "fw", "freie wähler"],
  "tierschutzpartei": ["tierschutzpartei", "tierschutz"],
  "volt": ["volt", "volt deutschland"],
  "oedp": ["oedp", "odp", "ödp"],
  "die-partei": ["die partei"],
  "bayernpartei": ["bp", "bayernpartei"],
  "ssw": ["ssw", "südschleswigscher wählerverband", "suedschleswigscher waehlerverband"],
};

/** Prüft, ob ein gegebener Name (aus Wahldaten) zur ParteiiD passt. */
export function partyMatch(partyName, partyId) {
  const normalized = normalizePartyName(partyName);
  const keys = PARTY_NAME_ALIASES[partyId] || [partyId];
  return keys.some(k => normalized === k || normalized === normalizePartyName(k));
}

/** Mapping für BTW-2025-Schlüssel (national & Länder). */
export const BTW_KEY_MAP = {
  "cdu-csu": ["CDU/CSU"],
  "spd": ["SPD"],
  "gruene": ["Grüne"],
  "fdp": ["FDP"],
  "linke": ["Die Linke"],
  "afd": ["AfD"],
  "bsw": ["BSW"],
  "freie-waehler": ["Freie Wähler"],
  "volt": ["Volt"],
  "tierschutzpartei": ["Tierschutzpartei"],
  "die-partei": ["Die PARTEI"],
  "oedp": ["ÖDP"],
  "die-heimat": ["Die Heimat"],
  "dkp": ["DKP"],
  "ssw": ["SSW"],
};

/**
 * Extrahiert BTW-2025-Ergebnisse für eine Partei (national + nach Bundesländern).
 * @param {string} partyId
 * @param {object} btwData - Inhalt von btw2025.json
 * @returns {{national: number|null, byState: Array<{state:string, value:number|null}>}}
 */
export function getBtwResults(partyId, btwData) {
  if (partyId === "cdu-csu") {
    const v = btwData.national?.["CDU/CSU"];
    return {
      national: typeof v === "number" ? +v.toFixed(1) : null,
      byState: (btwData.states || []).map(s => {
        const cdu = s.results?.CDU;
        const csu = s.results?.CSU;
        const has = (typeof cdu === "number") || (typeof csu === "number");
        return {
          state: s.name,
          value: has ? +(((typeof cdu === "number" ? cdu : 0) + (typeof csu === "number" ? csu : 0)).toFixed(1)) : null
        };
      })
    };
  }

  const keys = BTW_KEY_MAP[partyId] || [];
  let national = null;
  if (keys.length) {
    let found = false;
    let sum = 0;
    for (const k of keys) {
      const v = btwData.national?.[k];
      if (typeof v === "number") { found = true; sum += v; }
    }
    national = found ? +sum.toFixed(1) : null;
  }

  const byState = (btwData.states || []).map(s => {
    let found = false;
    let sum = 0;
    for (const k of keys) {
      const v = (s.results || {})[k];
      if (typeof v === "number") { found = true; sum += v; }
    }
    return { state: s.name, value: found ? +sum.toFixed(1) : null };
  });

  return { national, byState };
}

/**
 * Formatiert einen BTW-Wert für Anzeige (eine Dezimalstelle, Komma, %-Zeichen).
 */
export function formatBtwValue(value) {
  return typeof value === "number" ? value.toFixed(1).replace(".", ",") + " %" : "keine Angabe";
}