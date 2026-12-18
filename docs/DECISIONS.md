# M1 Fundament

## Planung
- `index.html`, `styles.css`, `app.js`: statischer Einstieg ohne Build-Abhängigkeiten.
- `pages/`: Pflichtseiten als eigenständige Platzhalterdokumente.
- `.github/workflows/`: CI-Grundgerüst.
- `_headers`: statische Sicherheitsheader.

## Entscheidungen
- Keine extern geladenen Schriftarten, Skripte oder Medien: beim Laden entstehen keine Drittverbindungen.
- Keine Pakete in M1; daher kein Paketmanager und keine Installationsskripte.
- Light/Dark folgt dem System. Ein manuell gewähltes Theme wird ausschließlich lokal im Browser gespeichert.
- Pflichtseiten bleiben explizite Entwürfe. Fakten und Rechtsangaben werden nicht erfunden.
