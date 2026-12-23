# Abwägen

**Unabhängige, quellenbasierte Informationen zur Politik in Deutschland – ohne Werbung, ohne Tracking.**

> Jede Aussage mit Quelle und Datum. Alle Parteien nach denselben Regeln. Lücken werden gezeigt, nicht gefüllt.

Abwägen ist eine öffentlich verfügbare Politik-Website und ein offenes Datenprojekt: Wahlen und Termine, Parteien und Programme, Pro-und-Contra-Argumente, ein Wahlkompass und ein täglicher Nachrichtenüberblick – durchgehend belegt oder sichtbar als Lücke markiert.

- **Website:** <https://abwaegen.syphon161.workers.dev>
- **Repository:** <https://github.com/syphon161/abwaegen>
- **Korrekturen:** Seite `/korrekturen/` auf der Website oder ein Issue im Repository

## Leitgedanken

1. **Belegen statt behaupten.** Jede inhaltliche Aussage trägt eine Quell-URL und ein Datum. Fehlt eine belastbare Quelle, steht dort „keine Angabe“ – geraten wird nie.
2. **Gleichbehandlung.** Alle Parteien, Programme und Argumente werden im selben Schema, mit gleichem Umfang und gleicher Darstellungslogik behandelt. Die Reihenfolge ist neutral (in der Regel alphabetisch); Parteifarben erscheinen ausschließlich in Datenvisualisierungen.
3. **Ruhe statt Manipulation.** Kein Tracking, keine Werbung, keine Wahlempfehlung und keine externen Requests beim Laden der Seiten.
4. **Prüfbar statt vertrauenswürdig.** Daten, Regeln und Entscheidungen liegen offen im Repository und werden automatisiert geprüft.

## Was die Website bietet

- **Wahlen & Termine** – kommende und vergangene Wahlen, amtliche Ergebnisse, Termine der Landtagswahlen.
- **Parteien & Programme** – Profile, Positionen, Programme und Finanzierung.
- **Argumente** – Pro und Contra zu Streitfragen, jeweils mit Belegen.
- **Wahlkompass & Swiper** – interaktive Orientierung ohne Wahlempfehlung.
- **Aussagen-Check & Versprechen-Tracker** – was Parteien gesagt und umgesetzt haben.
- **Glossar & Daily Brief** – Begriffserklärungen und die tägliche Nachrichtenübersicht.

## Schnellstart

Voraussetzungen: **Node.js ≥ 22** und **npm**.

```bash
npm install      # Abhängigkeiten
npm run dev      # lokaler Dev-Server (Astro)
npm run build    # vollständiger Build inkl. Checks und dist-Optimierung
npm test         # Daten-, Encoding-, Kontrast-, Locale- und Sync-Checks
```

- Für einen lokalen Build ohne externen Link-Check: `SKIP_LINK_CHECK=1 npm run build`.
- Vor dem ersten Push: `npm run hooks:install`. Der Pre-Push-Hook führt `npm run build` und `npm test` aus und blockiert den Push bei Exit-Code ungleich 0.

## Technik

- **Astro 7** mit statischem Output (`output: 'static'`), **Tailwind CSS 4**, TypeScript und Zod für die Datenvalidierung.
- **Keine Drittverbindungen beim Laden:** Schriften und Icons liegen lokal, es gibt weder Tracking noch Werbung.
- **Deployment:** Der Cloudflare Worker (`src/worker.js`) liefert `dist/` aus und setzt Cache-/Security-Header; die Konfiguration (inklusive täglichem Cron-Trigger) steht in `wrangler.toml`.
- **Sprachen:** Deutsch ist maßgeblich. Übersetzungen liegen unter `src/pages/<lang>/` für `en`, `fr`, `tr`, `es`, `it`, `pl` und `pt`.

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `src/pages/` | Seiten (Deutsch im Root, Sprachvarianten unter `en/`, `fr/`, `tr/`, `es/`, `it/`, `pl/`, `pt/`) |
| `src/components/` | Wiederverwendbare Astro-Komponenten |
| `src/layouts/` | Globales Layout (`Base.astro` mit Navigation, Footer, Metadaten) |
| `src/lib/` | Gemeinsame Logik (u. a. Compass-Score, Brief-Core, Locale-Routen) |
| `src/scripts/` | Clientseitige Skripte (Theme, Suche, Teilen, Glossar-Autolink) |
| `src/styles.css` | Design-Tokens und globales Styling |
| `src/data/` | **Autoritative Datenquelle** für alle Seiten |
| `data/` | Spiegel von `src/data/` plus generierte Artefakte (Brief-Tagesdateien, Programm-Zusammenfassungen) |
| `scripts/` | Datenaufbereitung, Prüfungen, Generatoren |
| `public/` | Statische Assets (Fonts, Icons, Marken-Logos, Manifest, Service-Worker) |
| `src/worker.js` | Cloudflare Worker: liefert `dist/` aus, optional `/api/argument-check` |
| `docs/` | Interne Dokumentation (Architektur, Daten, Design, Release u. a.) |

## Wichtige Skripte

### Entwickeln und prüfen

| Befehl | Zweck |
|---|---|
| `npm run dev` | Lokaler Dev-Server (Astro) |
| `npm run preview` | Gebaute Seite lokal ansehen |
| `npm run build` | Datenvalidierung, KI-Summary-Check, Neutralitätsreport, Wahltermin-Check, Astro-Build, OG/Sitemap/Search/RSS, externer Link-Check, Dist-Optimierung |
| `npm test` | Datenvalidierung, Encoding, Compass- und Argument-Check-Tests, WCAG-Kontrast, Locale-Parität, Sync-Validierung |
| `npm run lint` | Neutralitäts-Lint |
| `npm run check:ki` | KI-Zusammenfassungen prüfen (Bias-Wörter, Quellen, Seitenangaben) |
| `npm run check:links:internal` | Interne Links im Build prüfen |
| `npm run check:locale` | Sprachstatus gegen `i18n-status.json` prüfen |
| `npm run check:headings` | Heading-Hierarchie prüfen |
| `npm run check:contrast` | WCAG-Kontrast prüfen |
| `npm run check:cron` | Worker-Cron-Konfiguration prüfen |
| `npm run test:snapshot` | Startseiten-Snapshot |
| `npm run hooks:install` | Git-Hooks installieren (Pre-Push: Build + Tests) |
| `npm run audit:security` | Sicherheits-Audit |

### Daten aktualisieren und pflegen

| Befehl | Zweck |
|---|---|
| `npm run update:wahlen` | Wahltermine aktualisieren |
| `npm run fetch:brief` | Daily Brief holen und aufbereiten |
| `npm run update:taten` | Namentliche Abstimmungen aktualisieren |
| `npm run summarize:programme` | Programm-Zusammenfassungen erzeugen |
| `npm run clean:programme` | Programm-Zusammenfassungen bereinigen |
| `npm run check:sources` | Quellen aufbereiten und prüfen |
| `npm run check:elections` | Wahltermine prüfen |
| `npm run report:neutrality` | Neutralitätsreport erzeugen |
| `npm run screenshots` | Screenshots erzeugen |

## Daten und Quellen

- `src/data/` ist die maßgebliche Quelle; `data/` wird daraus gespiegelt. Details: [`docs/DATA.md`](docs/DATA.md).
- Politische Fakten und Wahltermine stammen aus Repo-Daten oder offiziellen Quellen (Bundeswahlleiterin, Landeswahlleiter, Bundestag). Fehlt eine Quelle, wird die Lücke markiert statt geraten.
- `node scripts/sync-data.mjs` synchronisiert `src/data/` nach `data/`; `node scripts/validate-sync.mjs` prüft die Übereinstimmung. Die Prüfung läuft auch in `npm test` mit.

### Datenquellen für Abstimmungen

- **abgeordnetenwatch.de API v2** (offen, kostenlos, kein API-Key): <https://www.abgeordnetenwatch.de/api/v2> – Lizenz-Meta laut API: CC0 1.0. Genutzt für namentliche Abstimmungen (Polls/Votes), z. B. Bundestag 21. Wahlperiode.
- **Bundestag DIP API** (kostenlos, API-Key erforderlich): <https://search.dip.bundestag.de/api/v1> – Dokumentation: <https://dip.bundestag.de/%C3%BCber-dip/hilfe/api>
- **Bundestag Open Data** (kostenlos, ohne API-Key): <https://www.bundestag.de/services/opendata>

## Automatische Updates

| Workflow | Zweck | Auslöser |
|---|---|---|
| `.github/workflows/ci.yml` | Checks, Build, Tests, Link-Check, Audits | Push / Pull Request |
| `.github/workflows/update-brief.yml` | Daily Brief und Wahltermine aktualisieren | täglich 00:00 UTC |
| `.github/workflows/update-brief-draft.yml` | Brief-Entwurf erzeugen | Mo–Fr 00:00 UTC |
| `.github/workflows/update-taten.yml` | Namentliche Abstimmungen laden | montags 00:00 UTC |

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

## Barrierefreiheit und Datenschutz

- Sichtbarer Fokus, Skip-Link zu `#main`, `prefers-reduced-motion` wird respektiert, Touch-Ziele mindestens 44px.
- WCAG-Kontraste werden automatisiert in `npm test` geprüft; Hell/Dunkel folgt dem System und lässt sich manuell umschalten.
- Kein Tracking, keine Werbung, keine Drittverbindungen beim Laden. Einstellungen (Theme, Textgröße, Kontrast) werden ausschließlich lokal im Browser gespeichert, es gibt keine Nutzerkonten.

## Dokumentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) – Aufbau und Datenfluss
- [`docs/DATA.md`](docs/DATA.md) – Datenformate und Validierung
- [`docs/DESIGN.md`](docs/DESIGN.md) – Design-System
- [`docs/DECISIONS.md`](docs/DECISIONS.md) – Entscheidungen
- [`docs/TRANSLATION.md`](docs/TRANSLATION.md) – Sprachen und Übersetzungsstatus
- [`docs/NEW_PARTY.md`](docs/NEW_PARTY.md) – eine neue Partei aufnehmen
- [`docs/RELEASE.md`](docs/RELEASE.md) – Release-Ablauf
- [`docs/POST_LAUNCH.md`](docs/POST_LAUNCH.md) – Aufgaben nach dem Launch
- [`AGENTS.md`](AGENTS.md) – verbindliche Arbeitsregeln (auch für KI-Agenten)

## Korrekturen und Mitarbeit

Fehler gefunden? Die Seite `/korrekturen/` erklärt den Korrekturprozess; alternativ ein Issue im Repository öffnen: <https://github.com/syphon161/abwaegen/issues>.

Wie Inhalte zustande kommen, steht auf der Website unter `/regeln/`, `/methodik/`, `/neutralitaet/` und `/charta/`.

## Zitation

Wenn du das Projekt als Quelle nutzt, zitiere es bitte über [`CITATION.cff`](CITATION.cff).

## Lizenz

[`CITATION.cff`](CITATION.cff) führt das Projekt als MIT-lizenziert. Eine separate `LICENSE`-Datei liegt derzeit nicht im Repository – diese Lücke ist bewusst sichtbar statt stillschweigend gefüllt.
