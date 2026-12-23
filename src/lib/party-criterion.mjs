/**
 * Aufnahmekriterium für die Parteien-Übersicht.
 *
 * Eine Partei gehört in die Übersicht, wenn sie
 * - Anspruch auf staatliche Teilfinanzierung nach § 18 Abs. 4 PartG hat
 *   (mindestens 0,5 % bei der letzten Bundestags- oder Europawahl oder
 *   1,0 % bei einer Landtagswahl; Parteien nationaler Minderheiten sind
 *   von der Schwelle ausgenommen) oder
 * - einen Sitz im Bundestag bzw. einem Landtag hat.
 *
 * Grundlage der Liste: amtliche Festsetzung der staatlichen Mittel für 2025
 * (Deutscher Bundestag, PM 3, Stichtag 31.12.2025). CDU und CSU werden auf
 * der Seite gemeinsam als "cdu-csu" geführt.
 */
export const CRITERION_TEXT =
  'Anspruch auf staatliche Teilfinanzierung nach § 18 PartG (mindestens 0,5 % bei der letzten Bundestags- oder Europawahl oder 1,0 % bei einer Landtagswahl) oder ein Sitz im Bundestag bzw. einem Landtag.';

export const CRITERION_SOURCE = {
  label: 'Parteiengesetz § 18 (gesetze-im-internet.de)',
  url: 'https://www.gesetze-im-internet.de/partg/__18.html',
  date: '2026-12-23',
};

export const FINANCING_SOURCE = {
  label: 'Deutscher Bundestag – Festsetzung der staatlichen Mittel für 2025 (PDF)',
  url: 'https://www.bundestag.de/resource/blob/1149698/finanz_25.pdf',
  date: '2026-12-23',
};

export const CRITERION_PARTY_IDS = new Set([
  'cdu-csu',
  'spd',
  'gruene',
  'fdp',
  'linke',
  'afd',
  'bsw',
  'freie-waehler',
  'volt',
  'tierschutzpartei',
  'die-partei',
  'oedp',
  'ssw',
  'familien-partei',
  'partei-des-fortschritts',
  'die-basis',
  'freie-sachsen',
  'bvb-freie-waehler',
  'tierschutz-hier',
  'buendnis-deutschland',
]);

export function meetsCriterion(id) {
  return CRITERION_PARTY_IDS.has(id);
}
