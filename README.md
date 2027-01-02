<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-wordmark-dark.svg">
    <img src="public/brand/logo-wordmark.svg" alt="Abwägen" width="320">
  </picture>
</p>

<p align="center">
  <strong>Politik verstehen. Selbst entscheiden.</strong><br>
  Unabhängige, quellenbasierte Informationen zur Politik in Deutschland: ohne Werbung, ohne Tracking.
</p>

<p align="center">
  <a href="https://abwaegen.syphon161.workers.dev"><b>Website</b></a> ·
  <a href="docs/ARCHITECTURE.md">Dokumentation</a> ·
  <a href="https://github.com/syphon161/abwaegen/issues">Ideen &amp; Fehler</a> ·
  <a href="CITATION.cff">Zitieren</a>
</p>

---

**Abwägen** ist eine öffentliche Politik-Website und ein offenes Datenprojekt: Wahlen und Termine, Parteien und Programme, Pro-und-Contra-Argumente, ein Wahlkompass und ein täglicher Nachrichtenüberblick. Jede Angabe ist belegt oder als Lücke markiert.

> **Die drei Regeln**
> 1. Jede Aussage mit Quelle und Datum, sonst steht dort „keine Angabe“.
> 2. Alle Parteien nach denselben Regeln und im selben Umfang.
> 3. Lücken werden gezeigt, nicht weggeraten.

## Was die Seite bietet

- 🗳️ **Wahlen & Termine:** kommende und vergangene Wahlen, amtliche Ergebnisse, Landtagswahl-Termine
- 🏛️ **Parteien & Programme:** Profile, Positionen, Programme und Finanzierung
- ⚖️ **Argumente:** Pro und Contra zu Streitfragen, jeweils mit Belegen
- 🧭 **Wahlkompass & Swiper:** interaktive Orientierung ohne Wahlempfehlung
- ✅ **Aussagen-Check & Versprechen-Tracker:** was Parteien gesagt und umgesetzt haben
- 📰 **Glossar & Daily Brief:** Begriffe einfach erklärt, täglich das Wichtigste aus offiziellen Quellen

## Aktualisierung (Daily Brief)

Der Daily Brief wird automatisch aktualisiert. Die Auslösung läuft über den Cloudflare-Worker-Cron (`wrangler.toml`), die eigentliche Aktualisierung über den GitHub-Actions-Workflow `update-brief.yml`.

| | |
|---|---|
| **Refresh-Zeiten** | Täglich um **00:00, 09:00, 12:00, 15:00, 18:00 und 21:00 Uhr** (Europe/Berlin, inkl. Sommer-/Winterzeit) |
| **Technischer Ablauf** | Stündlicher UTC-Cron im Worker; der Worker filtert auf die deutschen Zielzeiten und startet `workflow_dispatch` |
| **Was aktualisiert wird** | Daily Brief (offizielle RSS-Quellen), Wahltermine und DAWUM-Umfragen |
| **Zusammenfassung** | Mit Workers-AI-Key per KI; ohne Key extraktiv (Titel und Quelltext-Auszug) |
| **Manuell** | Workflow „Update data (Daily Brief + elections)“ per `workflow_dispatch` starten (optional mit `summary_date`) |
| **Bei Fehlern** | Automatisch wird ein GitHub-Issue angelegt oder aktualisiert |

Weitere automatische Läufe:

- **Abstimmungen (`update-taten.yml`):** wöchentlich montags, 00:00 Uhr UTC (namentliche Abstimmungen)
- **Brief-Entwurf (`update-brief-draft.yml`):** nur manuell (`workflow_dispatch`), erzeugt ein Draft-Artefakt
- **CI (`ci.yml`):** bei Push, Pull Request und manuell

## Schnellstart

Voraussetzung: Node.js >= 22 und npm.

```bash
npm install
npm run dev     # lokal entwickeln
npm run build   # vollständiger Build inkl. aller Checks
npm test        # Daten- und Qualitätsprüfungen
```

Für einen lokalen Build ohne externen Link-Check: `SKIP_LINK_CHECK=1` setzen. Vor dem ersten Push `npm run hooks:install` ausführen (Pre-Push-Hook prüft Build und Tests).

## Technik

- **Astro 7** mit statischem HTML, **Tailwind CSS 4**, TypeScript und Zod
- **Cloudflare Worker** liefert `dist/` aus (`wrangler.toml`) und übernimmt den Cron-Trigger für Brief-Updates
- **Keine Drittverbindungen beim Laden:** Schriften und Icons lokal, kein Tracking
- **Sprachen:** Deutsch ist maßgeblich; Übersetzungen: `en`, `fr`, `tr`, `es`, `it`, `pl`, `pt`

## Mitmachen

- Fehler gefunden? Die Seite `/korrekturen/` erklärt den Ablauf, oder direkt ein [Issue](https://github.com/syphon161/abwaegen/issues) öffnen.
- Wie Inhalte entstehen: `/regeln/` · `/methodik/` · `/neutralitaet/` · `/charta/`
- Neue Partei aufnehmen: [`docs/NEW_PARTY.md`](docs/NEW_PARTY.md)
- Arbeitsregeln für Beiträge (auch für KI-Agenten): [`AGENTS.md`](AGENTS.md)

## Danksagung

Ein herzlicher Dank geht an [@silasnetwin](https://github.com/silasnetwin) für die zahlreichen [Issues](https://github.com/syphon161/abwaegen/issues/created_by/silasnetwin) und [Pull Requests](https://github.com/syphon161/abwaegen/pulls?q=author%3Asilasnetwin). Die sorgfältigen Fehlermeldungen, Verbesserungsvorschläge und Codebeiträge sind eine wertvolle Unterstützung für das Projekt.

Weitere Beiträge sind jederzeit willkommen. Der Ablauf ist im Abschnitt [Mitmachen](#mitmachen) beschrieben.

## Zitieren

Wenn du das Projekt als Quelle nutzt, zitiere es bitte über [`CITATION.cff`](CITATION.cff).

## Lizenz

Dieses Projekt ist unter der [MIT-Lizenz](LICENSE) veröffentlicht. Die MIT-Lizenz ist eine von der [Open Source Initiative (OSI)](https://opensource.org/license/mit) anerkannte Open-Source-Lizenz.

<details>
<summary><b>Für Entwickler:innen: Skripte, Workflow-Details, Konfiguration und Datenquellen</b></summary>

### Projektstruktur

`src/pages/` Seiten · `src/components/` Komponenten · `src/layouts/` Layout · `src/lib/` Logik · `src/data/` **autoritative Daten** · `data/` Spiegel + generierte Artefakte · `scripts/` Prüfungen & Generatoren · `public/` Assets · `docs/` interne Dokumentation

### Skripte (Auswahl)

- **Entwickeln:** `dev`, `preview`, `build`, `test`
- **Prüfen:** `lint` / `lint:neutrality`, `check:ki`, `check:links:internal`, `check:locale`, `check:headings`, `check:contrast`, `check:cron`, `check:encoding`, `test:snapshot`, `test:brief`, `test:compass`, `test:security`, `audit:security`, `scan:secrets`
- **Daten pflegen:** `update:wahlen`, `fetch:brief`, `update:taten`, `summarize:programme`, `clean:programme`, `check:sources` / `sources:build`, `check:elections`, `report:neutrality`, `screenshots`, `update:agents-date`
- **Setup:** `hooks:install`

Die vollständige, verbindliche Liste steht in [`package.json`](package.json).

### Automatische Updates (Details)

- **`ci.yml`**: Checks, Build, Tests, Link-Check und Audits bei Push, Pull Request und manuell.
- **`update-brief.yml`**: Daily Brief + Wahltermine + DAWUM-Umfragen. Auslösung per Cloudflare-Worker-Cron (stündlicher UTC-Lauf, im Worker auf die deutschen Slots gefiltert). Zielzeiten: täglich 00:00, 09:00, 12:00, 15:00, 18:00 und 21:00 Uhr (Europe/Berlin). Zusätzlich manuell per `workflow_dispatch` (optional `summary_date`).
- **`update-brief-draft.yml`**: nur manuell (`workflow_dispatch`), erzeugt einen Brief-Draft als Artefakt (kein eigener Zeitplan, um Doppelläufe mit dem Worker-Cron zu vermeiden).
- **`update-taten.yml`**: montags 00:00 Uhr UTC, namentliche Abstimmungen.

Schlägt das Brief-Update fehl, wird automatisch ein GitHub-Issue angelegt oder aktualisiert.

### Konfiguration (optional)

- `CLOUDFLARE_ACCOUNT_ID` und `CLOUDFLARE_API_TOKEN` bzw. `CF_AI_TOKEN`: KI-Zusammenfassungen via Workers AI REST
- `CF_PAGES_DEPLOY_HOOK`: Cloudflare-Pages-Deploy nach einem Daten-Commit
- Worker-Cron: `GITHUB_TOKEN` als Secret (`wrangler secret put GITHUB_TOKEN`), optional `GITHUB_REPO` / `GITHUB_WORKFLOW`

Ohne KI-Key laufen die Brief-Jobs rein extraktiv (Titel und Quelltext-Auszug aus den offiziellen RSS-Quellen).

### Datenquellen für Abstimmungen

- **abgeordnetenwatch.de API v2** (offen, kein API-Key, laut API CC0 1.0): <https://www.abgeordnetenwatch.de/api/v2>
- **Bundestag DIP API** (kostenlos, API-Key nötig): <https://search.dip.bundestag.de/api/v1>
- **Bundestag Open Data** (kostenlos, ohne Key): <https://www.bundestag.de/services/opendata>

`src/data/` ist die maßgebliche Quelle, `data/` wird daraus gespiegelt (`node scripts/sync-data.mjs`, Prüfung: `node scripts/validate-sync.mjs`). Details: [`docs/DATA.md`](docs/DATA.md).

### KI-Argument-Check (vorbereitet, standardmäßig aus)

Seite `/argument-check/` und API `POST /api/argument-check` im Worker, aktiv nur mit `ARGUMENT_CHECK_ENABLED=1`. Antworten kommen ausschließlich aus dem eigenen Datenbestand; ohne Treffer: „Dazu habe ich keine belegten Quellen.“ Eingaben werden nicht gespeichert; Prompt-Injection und Wahlempfehlungen werden abgelehnt.

</details>
