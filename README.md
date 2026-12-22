# Abwägen

Unabhängige, quellenbasierte Informationen zur Politik in Deutschland – ohne Werbung, ohne Tracking.

Leitgedanken:

- Jede inhaltliche Aussage mit Quelle und Datum.
- Gleiche Regeln und gleicher Umfang für alle Parteien.
- Sichtbare Lücken statt geratener Angaben.

## Was die Website bietet

- **Wahlen & Termine** – kommende und vergangene Wahlen, amtliche Ergebnisse.
- **Parteien & Programme** – Profile, Positionen, Programme und Finanzierung.
- **Argumente** – Pro und Contra zu Streitfragen, jeweils mit Belegen.
- **Wahlkompass & Swiper** – interaktive Orientierung ohne Wahlempfehlung.
- **Aussagen-Check & Versprechen-Tracker** – was Parteien gesagt und umgesetzt haben.
- **Glossar & Daily Brief** – Begriffserklärungen und tägliche Nachrichtenübersicht.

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
| `src/pages/` | Seiten (Deutsch im Root, Sprachvarianten unter `en/`, `fr/`, `tr/`, `es/`, `it/`, `pl/`, `pt/`) |
| `src/components/` | Wiederverwendbare Astro-Komponenten |
| `src/layouts/` | Globales Layout (`Base.astro` mit Navigation, Footer, Metadaten) |
| `src/lib/` | Gemeinsame Logik (u. a. Compass-Score, Brief-Core, Locale-Routen) |
| `src/data/` | **Autoritative Datenquelle** für alle Seiten |
| `data/` | Spiegel von `src/data/` plus generierte Artefakte (Brief-Tagesdateien, Programm-Zusammenfassungen) |
| `scripts/` | Datenaufbereitung, Prüfungen, Generatoren |
| `public/` | Statische Assets (Fonts, Icons, Marken-Logos, Service-Worker) |
| `docs/` | Interne Dokumentation (Architektur, Daten, Design, Release u. a.) |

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

## Daten und Quellen

- `src/data/` ist die maßgebliche Quelle; `data/` wird daraus gespiegelt. Details: [`docs/DATA.md`](docs/DATA.md).
- Politische Fakten und Wahltermine stammen aus Repo-Daten oder offiziellen Quellen (Bundeswahlleiterin, Landeswahlleiter, Bundestag). Fehlt eine Quelle, wird die Lücke markiert statt geraten.
- `node scripts/sync-data.mjs` synchronisiert `src/data/` nach `data/`; `node scripts/validate-sync.mjs` prüft die Übereinstimmung. Die Prüfung läuft auch in `npm test` mit.

### Datenquellen für Abstimmungen

- **abgeordnetenwatch.de API v2** (offen, kostenlos, kein API-Key): https://www.abgeordnetenwatch.de/api/v2 – Lizenz-Meta laut API: CC0 1.0. Genutzt für namentliche Abstimmungen (Polls/Votes), z. B. Bundestag 21. Wahlperiode.
- **Bundestag DIP API** (kostenlos, API-Key erforderlich): https://search.dip.bundestag.de/api/v1 – Dokumentation: https://dip.bundestag.de/%C3%BCber-dip/hilfe/api
- **Bundestag Open Data** (kostenlos, ohne API-Key): https://www.bundestag.de/services/opendata

## Automatische Updates

| Workflow | Zweck | Auslöser |
|---|---|---|
| `.github/workflows/ci.yml` | Checks, Build, Tests, Link-Check, Audits | Push / Pull Request |
| `.github/workflows/update-brief.yml` | Daily Brief und Wahltermine aktualisieren | täglich 04:17 und 15:17 UTC |
| `.github/workflows/update-brief-draft.yml` | Brief-Entwurf erzeugen | Mo–Fr 05:17 UTC |
| `.github/workflows/update-taten.yml` | Namentliche Abstimmungen laden | montags 03:23 UTC |

Alle Workflows lassen sich zusätzlich manuell per „Run workflow“ starten. Schlägt das Brief-Update fehl, wird automatisch ein GitHub-Issue angelegt oder aktualisiert.

### Konfiguration (optional)

- `CLOUDFLARE_ACCOUNT_ID` (GitHub Actions Secret): für KI-Zusammenfassungen via Workers AI REST.
- `CLOUDFLARE_API_TOKEN` oder `CF_AI_TOKEN` (GitHub Actions Secret): für KI-Zusammenfassungen via Workers AI REST.
- `CF_PAGES_DEPLOY_HOOK` (GitHub Actions Secret): löst nach einem Daten-Commit einen Cloudflare-Pages-Deploy aus.
- Für den Cloudflare-Worker-Cron (`wrangler.toml`, `/__scheduled`): `GITHUB_TOKEN` als Worker-Secret (`wrangler secret put GITHUB_TOKEN`), optional `GITHUB_REPO`/`GITHUB_WORKFLOW` als Vars.

Ohne KI-Key laufen die Brief-Jobs rein extraktiv (Titel und Quelltext-Auszug aus den offiziellen RSS-Quellen). Nur mit gesetztem Key wird Cloudflare Workers AI genutzt und Einträge erhalten `KI-Entwurf`.

## KI-Argument-Check (vorbereitet, standardmäßig aus)

- Seite: `/argument-check/` (Eingabe max. 500 Zeichen, keine Speicherung).
- API: `POST /api/argument-check` im Cloudflare Worker (`src/worker.js`), nur aktiv bei `ARGUMENT_CHECK_ENABLED=1`.
- Antworten ausschließlich aus eigenem Datenbestand (`src/data/argument-themen.json`, `src/data/sources.json`); ohne Treffer: „Dazu habe ich keine belegten Quellen.“
- Missbrauchsschutz: Prompt-Injection und Wahlempfehlungen werden abgelehnt, Rate-Limit pro IP (best effort), Eingaben werden nicht gespeichert.

## Dokumentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) – Aufbau und Datenfluss
- [`docs/DATA.md`](docs/DATA.md) – Datenformate und Validierung
- [`docs/DESIGN.md`](docs/DESIGN.md) – Design-System
- [`docs/DECISIONS.md`](docs/DECISIONS.md) – Entscheidungen
- [`docs/TRANSLATION.md`](docs/TRANSLATION.md) – Sprachen und Übersetzungsstatus
- [`docs/RELEASE.md`](docs/RELEASE.md) – Release-Ablauf

## Korrekturen und Mitarbeit

Fehler gefunden? Die Seite `/korrekturen/` erklärt den Korrekturprozess; alternativ ein Issue im Repository öffnen: https://github.com/syphon161/abwaegen/issues

## Zitation

Wenn du das Projekt als Quelle nutzt, zitiere es bitte über [`CITATION.cff`](CITATION.cff).
