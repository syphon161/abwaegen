import { writeFile } from 'node:fs/promises';

// Optional source adapter (Issue #2).
// Fetches recent Bundestag DIP Vorgänge as a draft. Does NOT overwrite src/data/brief.json.
// Review before publishing: check title/summary, then merge curated entries into brief.json.

const endpoint = 'https://search.dip.bundestag.de/api/v1/vorgang?f.datum.start=2026-01-01&rows=10&format=json';
const res = await fetch(endpoint, { headers: { 'Accept': 'application/json' } });
if (!res.ok) throw new Error(`DIP API request failed: ${res.status}`);
const data = await res.json();
const docs = Array.isArray(data.documents) ? data.documents : [];

const draft = docs.slice(0, 10).map((d) => ({
  id: `dip-${d.id}`,
  date: (d.datum || d.aktualisiert || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
  title: d.titel || 'Vorgang (DIP)',
  summary: `Vorgang aus dem Dokumentations- und Informationssystem des Bundestags. Typ: ${d.vorgangstyp || '—'}. Bitte redaktionell prüfen und in verständliche Sprache übertragen.`,
  why: 'Parlamentarische Vorgänge sind Primärquellen für politische Entscheidungen.',
  status: 'Quellenbasiert',
  sources: [
    {
      label: 'DIP Bundestag — Vorgang',
      url: d.fundstelle?.url || `https://dip.bundestag.de/vorgang/${encodeURIComponent(d.id)}`,
      date: (d.datum || '').slice(0, 10) || new Date().toISOString().slice(0, 10)
    }
  ],
  tags: ['Bundestag', d.vorgangstyp || 'Vorgang'].filter(Boolean)
}));

await writeFile('src/data/brief.draft.json', JSON.stringify(draft, null, 2) + '\n', 'utf8');
console.log(`Wrote ${draft.length} draft items to src/data/brief.draft.json (review required).`);
