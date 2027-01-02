import logos from "../../data/logos.json";

/**
 * Alle lokal eingebundenen Logo-Dateien einer Partei.
 * Leeres Array bedeutet: kein Logo vorhanden, Monogramm verwenden.
 * CDU/CSU hat zwei Dateien (CDU und CSU), die gemeinsam in einer Kachel erscheinen.
 */
export function logoFilesFor(id) {
  const entry = (logos || []).find((l) => l.id === id);
  if (!entry || entry.status !== "ok") return [];
  const files = Array.isArray(entry.files) ? entry.files.filter(Boolean) : [];
  if (files.length) return files;
  return entry.file ? [entry.file] : [];
}

/** Karte id -> Dateiliste, z. B. für Client-Payloads. */
export function logoFileMap() {
  return Object.fromEntries((logos || []).map((l) => [l.id, logoFilesFor(l.id)]));
}
