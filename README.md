# Abwägen
why did ts get nuked? will get fixed soon...
## Datenquellen (Taten / Abstimmungen)

- **abgeordnetenwatch.de API v2** (offen, kostenlos, kein API-Key): https://www.abgeordnetenwatch.de/api/v2  
  Lizenz-Meta laut API: CC0 1.0. Nutzung für namentliche Abstimmungen (Polls/Votes), z. B. Bundestag 21. Wahlperiode.
- **Bundestag DIP API** (kostenlos, API-Key erforderlich): https://search.dip.bundestag.de/api/v1  
  Dokumentation: https://dip.bundestag.de/%C3%BCber-dip/hilfe/api
- **Bundestag Open Data** (kostenlos, ohne API-Key): https://www.bundestag.de/services/opendata

## Updates

- `npm run update:taten` – lädt namentliche Abstimmungen (21. WP) über abgeordnetenwatch API und schreibt `data/taten/`.
- Workflow: `.github/workflows/update-taten.yml` (wöchentlich).
