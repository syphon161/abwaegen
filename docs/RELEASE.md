# Release / Deployment

## Ablauf
1. Änderung auf Branch entwickeln.
2. `npm test` und `npm run build` lokal prüfen.
3. PR öffnen (oder direkt auf `main`, wenn bewusst). CI muss grün sein (Build, Lint, Link-Check, Tests/Audits).
4. Merge nach `main`.
5. Cloudflare Workers Builds/Deployment deployt den aktuellen `main`-Stand (Konfiguration: `wrangler.toml`, Worker `src/worker.js`, Assets `dist/`).

## Vor dem Release prüfen
- Build/CI grün.
- Keine Secrets im Repo/Client-Code.
- Datenänderungen haben Quellen/Datum (`scripts/validate-data.mjs`).
- KI-Zusammenfassungen bestehen `scripts/check-ki-summaries.mjs`.
- Bei inhaltlichen Änderungen: Changelog/Korrekturen-Seite prüfen.

## Rollback
- Schneller Rollback über Git: letzten bekannten guten Commit auf `main` wiederherstellen/revertieren und neu deployen.
- In Cloudflare kann zusätzlich auf ein vorheriges Deployment zurückgewechselt werden (Dashboard/Workers Deployments).

## Daten-Updates
- Cron (Cloudflare) triggert den GitHub-Workflow für Wahltermine/Brief täglich um 00:00, 09:00, 12:00, 15:00, 18:00 und 21:00 Uhr deutscher Zeit (Europe/Berlin).
- Manuell: `workflow_dispatch` oder lokale Scripts (`npm run update:wahlen`, `npm run fetch:brief`).
