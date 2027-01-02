# Daten

## Grundregeln
- Politische Fakten/Wahltermine nur aus Repo-Dateien oder offiziellen Quellen (Bundeswahlleiterin, Landeswahlleiter, Bundestag).
- Fehlende Quelle/unsicherer Wert: Lücke markieren, nicht raten.
- Datumsformat: ISO `YYYY-MM-DD`.

## Wichtige Dateien

| Datei | Zweck | Wichtige Felder |
|---|---|---|
| `src/data/brief.json`, `data/brief.json` | Daily Brief Einträge | `id`, `date`, `title`, `summary`, `status`, `sources[]` (`label`,`url`,`date`), optional `aiDraft`/`tags` |
| `src/data/parties.json` | Parteiprofile/Vergleich | `id`, `name`, `programUrl`, `sourceDate`, `topics.*` mit `position/costs/feasibility/criticism/factcheck/source` |
| `src/data/arguments.json` | Pro/Contra-Argumente | `id`, `title`, `updatedAt`, `pro[]/contra[]` mit `claim`, `sourceLabel`, `sourceUrl`, `sourceDate` |
| `src/data/elections.json` | Wahlen/Ergebnisse (Bund/Termine) | `id`, `name`, `date`, `level`, `source.label`, `source.url` |
| `src/data/landtagswahlen.json` | Letzte/kommende Landtagswahl-Daten je Bundesland | Land, Datum, Status, Quelle |
| `src/data/wahlen.json`, `data/wahlen.json` | Automatisch aktualisierte Wahltermine (Bund + 16 Länder) | `fetchedAt`, `sources[]`, `items[]` mit `id`, `type`, `name`, `date` (oder `null`), `source`, `fetchedAt`, `notes` |
| `src/data/topics.json` | Themenlabels + „Einfach erklärt“ | `id`, `label.*`, `simple.*` (3 Sätze), `sourceLabel`, `sourceUrl` |
| `src/data/glossary.json` | Glossar-Begriffe | `id`, `term.<lang>`, `def.<lang>` |
| `data/programme-zusammenfassung.json` | KI-Entwürfe aus Programmtexten | `meta` (`status`, `model`, `generatedAt`), `topics[]`, `parties[].topics.*.statements[]` mit Seitenbezug |
| `data/bias-woerter.json` | Bias-Wortliste für KI-Check | `words[]` |
| `src/data/source-profiles.json` | Quellenprofile/Einordnung | Domain/Label/Beschreibung/Einordnung |

## Aktualisierung
- Wahltermine: `npm run update:wahlen` (und `node scripts/update-elections.mjs`)
- Brief: `npm run fetch:brief`
- Programm-Zusammenfassungen: `npm run summarize:programme` (liest `data/programme/`)

## Validierung
- `npm run test` / `npm run build`: `scripts/validate-data.mjs` prüft Pflichtfelder, ISO-Daten und URLs.
- `npm run check:ki`: prüft KI-Zusammenfassungen (Bias-Wörter, Quellen/Seitenangaben, Längenrahmen).
