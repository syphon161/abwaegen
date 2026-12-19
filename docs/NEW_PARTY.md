# Neue Partei hinzufügen

## Ziel
Neue Parteien nur mit Primärquellen und im gleichen Raster wie bestehende Einträge ergänzen.

## Schritte
1. **Primärquelle sichern**: offizielles Wahl-/Grundsatzprogramm (URL + Datum). Quelle muss öffentlich und zitierbar sein.
2. **Datensatz ergänzen**: Eintrag in `src/data/parties.json` anlegen.
   - Pflichtfelder: `id`, `name`, `programUrl`, `sourceDate` (YYYY-MM-DD), `overview`, `topics`.
   - `topics` muss dieselben Keys wie die bestehenden Parteien enthalten (gleiches Raster).
   - Pro Topic: `position`, `source` (URL), `costs`, `feasibility`, `criticism`, `factcheck`.
3. **Keine Bewertungen erfinden**: nur belegbare, neutrale Zusammenfassungen. Fehlendes als Lücke markieren.
4. **Optional Programmtexte**: Rohtext/PDF unter `data/programme/` ablegen (für Zusammenfassungs-Pipeline). Nur mit Quelle/Seitenbezug.
5. **Prüfen**:
   - `node scripts/validate-data.mjs`
   - `npm run build`
6. **Transparenz**: Wenn eine Partei bewusst noch nicht erfasst ist, in `src/data/parties-missing.json` mit Status/Grund/Quelle führen.

## Regeln
- Keine Empfehlungen, keine Rankings.
- Gleiche Felder und gleiche Darstellungslogik für alle Parteien.
- Jede Aussage mit Quelle/Datum; Seitenzahl wenn vorhanden.
