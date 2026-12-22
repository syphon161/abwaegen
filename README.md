<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-wordmark-dark.svg">
  <img src="public/brand/logo-wordmark-light.svg" alt="Abwägen" width="294" height="60">
</picture>

# Abwägen

Unabhängiges Informationsprojekt zur Politik in Deutschland: Wahlen und Termine, Parteien und Programme, Pro-/Contra-Argumente, Wahlkompass, Swiper, Aussagen- und Versprechen-Tracker, Glossar und Daily Brief.

Leitgedanken: jede inhaltliche Aussage mit Quelle und Datum, gleiche Regeln für alle Parteien, sichtbare Lücken statt geratener Angaben – ohne Werbung und ohne Tracking.

## Schnellstart

Voraussetzungen: Node.js ≥ 22 und npm.

```bash
npm install      # Abhängigkeiten
npm run dev      # lokaler Dev-Server (Astro)
npm run build    # vollständiger Build inkl. Checks und dist-Optimierung
npm test         # Daten-, Encoding-, Kontrast-, Locale- und Sync-Checks
```

Für einen lokalen Build ohne externen Link-Check: `SKIP_LINK_CHECK=1` setzen.

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `src/pages/` | Seiten (Deutsch und Sprachvarianten unter `en/`, `fr/`, `tr/`, `es/`, `it/`, `pl/`, `pt/`) |
| `src/components/` | Wiederverwendbare Astro-Komponenten |
| `src/layouts/` | Layout (`Base.astro` mit Navigation, Footer, Metadaten) |
| `src/lib/` | Gemeinsame Logik (u. a. Compass-Score, Brief-Core, Locale-Routen) |
| `src/data/` | **Autoritative Datenquelle** für alle Seiten |
| `data/` | Spiegel von `src/data/` plus generierte Artefakte (Brief-Tagesdateien, Programm-Zusammenfassungen) |
| `scripts/` | Datenaufbereitung, Prüfungen, Generatoren |
| `public/` | Statische Assets (Fonts, Icons, Marken-Logos, Service-Worker) |
| `docs/` | Interne Dokumentation (u. a. `docs/DATA.md`) |

## Wichtige Skripte

| Befehl | Zweck |
|---|---|
| `npm run build` | Datenvalidierung, KI-Summary-Check, Neutralitätsreport, Wahltermin-Check, Astro-Build, OG/Sitemap/Search/RSS, externer Link-Check, Dist-Optimierung |
| `npm test` | Datenvalidierung, Encoding, Compass- und Argument-Check-Tests, WCAG-Kontrast, Locale-Parität, Sync-Validierung |
| `npm run lint` | Neutralitäts-Lint |
| `npm run check:ki` | KI-Zusammenfassungen prüfen (Bias-Wörter, Quellen, Seitenangaben) |
| `npm run check:links:internal` | Interne Links im Build prüfen |
| `npm run check:locale` | Sprachstatus gegen `i18n-status.json` prüfen |
| `npm run check:headings` | Heading-Hierarchie prüfen |
| `npm run test:snapshot` | Startseiten-Snapshot |
| `npm run update:wahlen` | Wahltermine aktualisieren |
| `npm run fetch:brief` | Daily Brief holen und aufbereiten |
| `npm run update:taten` | Namentliche Abstimmungen aktualisieren |
| `npm run summarize:programme` | Programm-Zusammenfassungen erzeugen |
| `npm run screenshots` | Screenshots erzeugen |

## Datenquellen (Taten / Abstimmungen)

- **abgeordnetenwatch.de API v2** (offen, kostenlos, kein API-Key): https://www.abgeordnetenwatch.de/api/v2  
  Lizenz-Meta laut API: CC0 1.0. Nutzung für namentliche Abstimmungen (Polls/Votes), z. B. Bundestag 21. Wahlperiode.
- **Bundestag DIP API** (kostenlos, API-Key erforderlich): https://search.dip.bundestag.de/api/v1  
  Dokumentation: https://dip.bundestag.de/%C3%BCber-dip/hilfe/api
- **Bundestag Open Data** (kostenlos, ohne API-Key): https://www.bundestag.de/services/opendata

## Updates

- `npm run update:taten` – lädt namentliche Abstimmungen (21. WP) über die abgeordnetenwatch-API und schreibt `data/taten/`.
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

## Daten-Sync-Struktur (`src/data/` ↔ `data/`)

**Autoritative Quelle: `src/data/`**

- Alle Astro-Seiten und Komponenten lesen ihre Daten aus `src/data/`.
- `scripts/fetch-brief.mjs` schreibt primär nach `src/data/brief.json` und synchronisiert dann nach `data/`.
- `scripts/build-brief-storage.mjs` schreibt sowohl nach `data/brief/` (Tagesdateien) als auch nach `src/data/brief.json` (Kompatibilitäts-Liste).

**Synchronisation**

- `node scripts/sync-data.mjs` kopiert alle gemeinsam verwalteten Dateien von `src/data/` nach `data/`. Nicht verwaltete Dateien in `data/` bleiben unangetastet (sie werden nur gemeldet).
- `npm test` prüft mit `node scripts/validate-sync.mjs`, ob beide Verzeichnisse übereinstimmen.
- Die GitHub-Workflows `update-brief.yml` und `update-taten.yml` validieren den Sync vor dem Commit.

**Vom Sync verwaltete Dateien** (Auswahl): `brief.json`, `swiper.json`, `sources.json`, `landtagswahlen.json`, `landtagsseiten.json`, `programme.json`, `arguments.json`, `argument-themen.json`, `elections.json`, `wahlen.json`, `btw2025*.json`, `compass.json`, `germany-map.json`, `landesparteien.json`, `parties*.json`, `versprechen.json`, `neutrality-report.json`, `topics.json`, `glossary.json`, `source-profiles.json`, `schema.ts`.

**Abweichungen erkennen**

- `npm test` endet fehlgeschlagen, wenn eine verwaltete Datei in `src/data/` und `data/` abweicht oder nur in `data/` existiert.

## KI-Argument-Check (vorbereitet, standardmäßig aus)

- Seite: `/argument-check/` (statische Seite, Eingabe max. 500 Zeichen, keine Speicherung).
- API: `POST /api/argument-check` im Cloudflare Worker (`src/worker.js`), nur aktiv wenn `ARGUMENT_CHECK_ENABLED=1` gesetzt ist.
- Antwort nur aus eigenem Datenbestand (`src/data/argument-themen.json`, `src/data/sources.json`); ohne Treffer: „Dazu habe ich keine belegten Quellen.“
- Benötigt Workers-AI-Binding (`[ai]` in `wrangler.toml`) und aktiviertes Feature-Flag. Ohne aktivierte KI/Flag zeigt die Seite einen Fallback-Hinweis.
- Missbrauchsschutz: Prompt-Injection/Wahlempfehlung werden abgelehnt, Rate-Limit pro IP (best effort), Eingaben werden nicht gespeichert.
