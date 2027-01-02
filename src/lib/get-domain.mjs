/**
 * Extrahiert die Domain aus einer URL.
 * @param {string} url
 * @returns {string}
 */
export function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return String(url || '');
  }
}