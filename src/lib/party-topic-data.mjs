/**
 * Vereinheitlicht Programm-Daten für die Parteiseiten und den Vergleich.
 *
 * Bevorzugt werden die geprüften Programmauszüge mit Seitenangabe
 * (`programme-zusammenfassung.json`). Fehlt für eine Partei ein solcher
 * Auszug, wird das Parteiprofil (`parties.json`) verwendet, mit klarer
 * Kennzeichnung, dass es sich um eine Zusammenfassung ohne Seitenangabe
 * handelt. Nichts wird dabei erfunden: fehlende Angaben bleiben als Lücke
 * sichtbar.
 */
export function mergeTopicData(party, summaryParty, topic) {
  const summary = summaryParty?.topics?.[topic.id];
  if (summary) return summary;

  const profile = party?.topics?.[topic.id];
  if (!profile) return null;

  const source = profile.source || party?.programUrl || null;
  const sourceLabel = party?.program || party?.name || 'Parteiprogramm';
  const sourceDate = profile.sourceDate || party?.sourceDate || null;

  return {
    label: topic.label,
    status: 'Zusammenfassung aus dem Parteiprofil',
    statements: [
      {
        text: profile.position,
        source,
        sourceLabel,
        sourceDate,
        financing: 'nicht beziffert',
      },
    ],
    finance: {
      status: 'nicht beziffert',
      amount: null,
      timeframe: null,
      counterfinancing: profile.costs,
      source,
      sourceDate,
      note: 'Angaben aus dem Parteiprofil; kein separat geprüfter Programmauszug mit Seitenangabe.',
    },
    machbarkeit: {
      text: profile.feasibility,
      source,
      sourceLabel,
      sourceDate,
    },
    kritik: {
      text: profile.criticism,
      source: profile.criticismSourceUrl || null,
      sourceLabel: profile.criticismSourceLabel || null,
      sourceDate: profile.criticismSourceDate || null,
    },
    faktencheck: {
      text: profile.factcheck,
      source: profile.factcheckSourceUrl || null,
      sourceLabel: profile.factcheckSourceLabel || null,
      sourceDate: profile.factcheckSourceDate || null,
    },
  };
}
