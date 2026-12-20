<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-wordmark-dark.svg">
  <img src="public/brand/logo-wordmark-light.svg" alt="Abwägen" width="294" height="60">
</picture>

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

## Brief-Update (automatisch)

- Workflow: `.github/workflows/update-brief.yml` (täglich per Cron + manuell per `workflow_dispatch`).
- Skript: `node scripts/fetch-brief.mjs` (holt Bundestag-RSS/hib, schreibt `src/data/brief.json` und baut Tagesdaten unter `data/brief/`).
- Ohne KI-Key läuft der Job rein extraktiv (Titel/Quelltext-Auszug aus den offiziellen RSS-Quellen). Nur wenn ein KI-Key gesetzt ist, wird Cloudflare Workers AI für die Zusammenfassung genutzt; nur dann erhalten Einträge `KI-Entwurf`.

### Secrets / Variablen

- `CLOUDFLARE_ACCOUNT_ID` (optional, GitHub Actions Secret): für KI-Zusammenfassung via Workers AI REST.
- `CLOUDFLARE_API_TOKEN` oder `CF_AI_TOKEN` (optional, GitHub Actions Secret): für KI-Zusammenfassung via Workers AI REST.
- `CF_PAGES_DEPLOY_HOOK` (optional, GitHub Actions Secret): löst nach einem Daten-Commit einen Cloudflare-Pages-Deploy aus, falls kein Git-Deploy verbunden ist.
- Für den Cloudflare-Worker-Cron (`wrangler.toml`, `/__scheduled`): `GITHUB_TOKEN` als Worker-Secret setzen (`wrangler secret put GITHUB_TOKEN`), optional `GITHUB_REPO`/`GITHUB_WORKFLOW` als Vars. Der Worker triggert nur den GitHub-Workflow.

### Manuell starten

1. GitHub → Actions → „Update data (Daily Brief + elections)“ → „Run workflow“.
2. Oder lokal: `node scripts/fetch-brief.mjs` (optional mit `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN`/`CF_AI_TOKEN` für KI-Zusammenfassung).

Wenn der Workflow fehlschlägt, wird automatisch ein GitHub-Issue angelegt/aktualisiert.

## KI-Argument-Check (vorbereitet, standardmäßig aus)

- Seite: `/argument-check/` (statische Seite, Eingabe max. 500 Zeichen, keine Speicherung).
- API: `POST /api/argument-check` im Cloudflare Worker (`src/worker.js`), nur aktiv wenn `ARGUMENT_CHECK_ENABLED=1` gesetzt ist.
- Antwort nur aus eigenem Datenbestand (`src/data/argument-themen.json`, `src/data/sources.json`); ohne Treffer: "Dazu habe ich keine belegten Quellen."
- Benötigt Workers-AI-Binding (`[ai]` in `wrangler.toml`) und aktiviertes Feature-Flag. Ohne aktivierte KI/Flag zeigt die Seite einen Fallback-Hinweis.
- Missbrauchsschutz: Prompt-Injection/Wahlempfehlung werden abgelehnt, Rate-Limit pro IP (best effort), Eingaben werden nicht gespeichert.
