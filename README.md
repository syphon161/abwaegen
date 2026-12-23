<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-wordmark-dark.svg">
  <img src="public/brand/logo-wordmark.svg" alt="Abwägen" width="340">
</picture>

**Politik verstehen. Selbst entscheiden.**

Unabhängige, quellenbasierte Informationen zur Politik in Deutschland –<br>
ohne Werbung, ohne Tracking, ohne Wahlempfehlung.

<p>
  <a href="https://abwaegen.syphon161.workers.dev"><img alt="Website" src="https://img.shields.io/badge/Website-abwaegen.syphon161.workers.dev-0F5C5C?logo=cloudflare&logoColor=white"></a>
  <a href="https://github.com/syphon161/abwaegen/actions/workflows/ci.yml"><img alt="CI-Status" src="https://github.com/syphon161/abwaegen/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <img alt="Node.js ≥ 22" src="https://img.shields.io/badge/Node.js-%E2%89%A5%2022-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="Astro 7" src="https://img.shields.io/badge/Astro-7-FF5D01?logo=astro&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
</p>
<p>
  <img alt="Werbefrei" src="https://img.shields.io/badge/Werbung-keine-2EA44F">
  <img alt="Kein Tracking" src="https://img.shields.io/badge/Tracking-keins-2EA44F">
  <img alt="8 Sprachen" src="https://img.shields.io/badge/Sprachen-8-0F5C5C">
  <a href="#mitmachen"><img alt="Pull Requests willkommen" src="https://img.shields.io/badge/PRs-willkommen-C08A2E"></a>
</p>

[Website](https://abwaegen.syphon161.workers.dev) ·
[Dokumentation](docs/) ·
[Fehler melden](https://github.com/syphon161/abwaegen/issues) ·
[Mitmachen](#mitmachen)

</div>

---

## Warum Abwägen?

> Abwägen ist ein unabhängiges, öffentliches Informationsprojekt. Ziel ist nachvollziehbare politische Orientierung mit offenen Quellen – keine Wahlempfehlung, sondern überprüfbare Fakten, Argumente und Taten.

Drei Regeln gelten für jede Seite und jeden Eintrag:

| | Prinzip | Was das konkret bedeutet |
|---|---|---|
| 📚 | **Quellenpflicht** | Jede inhaltliche Aussage bekommt Quell-URL und Datum. Politische Fakten und Wahltermine stammen aus Repo-Daten oder amtlichen Quellen (Bundeswahlleiterin, Landeswahlleiter, Bundestag) – nie aus dem Gedächtnis. |
| ⚖️ | **Gleichbehandlung** | Alle Parteien werden im selben Schema, mit demselben Umfang und derselben Darstellungslogik behandelt. Parteifarben dienen nur der Datenvisualisierung, nie der Bedienung. |
| 🕳️ | **Lücken sichtbar** | Fehlt eine Quelle oder ein belegbarer Wert, steht das ausdrücklich da („keine Angabe“) – statt einer geratenen Zahl. |

## Was die Website bietet

| Bereich | Was du dort findest |
|---|---|
| 🗳️ **Wahlen & Termine** | Kommende und vergangene Wahlen in Bund und 16 Ländern, amtliche Ergebnisse und Karten. |
| 🏛️ **Parteien & Programme** | Profile, Positionen, Programme, Finanzierung und Regierungsbeteiligungen – für alle Parteien im gleichen Raster. |
| 💬 **Argumente** | Pro und Contra zu Streitfragen, jede Behauptung mit Quelle, Datum und Gegenposition. |
| 🧭 **Wahlkompass & Swiper** | Interaktive Orientierung: Thesen gewichten, Positionen vergleichen – ausdrücklich ohne Wahlempfehlung. |
| ✅ **Aussagen-Check & Versprechen** | Was Parteien gesagt, versprochen und umgesetzt haben – nachgehalten mit Belegen. |
| 📊 **Umfragen & Vergleich** | Sonntagsfrage, Umfragedaten und ein neutraler Parteivergleich. |
| 📖 **Glossar & Brief** | Politische Begriffe einfach erklärt plus ein täglicher Nachrichtenüberblick mit Quellen. |
| 🔎 **Quellen & Politik-Check** | Die durchsuchbare Quellenbibliothek mit Abrufdaten und Quellenprofile zur Einordnung. |
| 🌍 **8 Sprachen** | Deutsch (vollständig) sowie Englisch, Französisch, Türkisch, Spanisch, Italienisch, Polnisch und Portugiesisch (im Ausbau). |
| 📱 **Offline & installierbar** | PWA-Manifest und Service Worker: nutzbar auch ohne Netz, ohne externe Requests beim Laden. |

## Einblick

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="screenshots/more-desktop-dark.png">
    <img src="screenshots/more-desktop.png" alt="Abwägen auf dem Desktop: Startseite mit geöffnetem Menü „Mehr“" width="880">
  </picture>
</p>

<details>
<summary><b>Weitere Ansichten</b> – Mobil, Tablet, Tab-Bar und Dark Mode</summary>

<br>

| Mobil (hell) | Mobil (dunkel) |
|:---:|:---:|
| <img src="screenshots/more-mobile.png" alt="Mobiles Menü, hell" width="250"> | <img src="screenshots/more-mobile-dark.png" alt="Mobiles Menü, dunkel" width="250"> |

| Tablet | Tab-Bar (Mobil) |
|:---:|:---:|
| <img src="screenshots/more-tablet.png" alt="Tablet-Ansicht" width="420"> | <img src="screenshots/tabbar-mobile.png" alt="Mobile Tab-Bar" width="250"> |

</details>

## Technik

| Schicht | Technik |
|---|---|
| **Framework** | [Astro](https://astro.build) 7 – statisches HTML, kein Server-Rendering |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) 4 plus eigenes Design-Token-System |
| **Sprache** | TypeScript / modernes JavaScript (ESM) |
| **Daten** | JSON im Repo, geprüft mit [Zod](https://zod.dev) |
| **Hosting** | [Cloudflare Workers](https://workers.cloudflare.com) – statische Assets aus `dist/` plus Worker für Header & Cron |
| **Tests & Checks** | Node.js-Prüfskripte, Playwright für Screenshots |
| **Laufzeit** | Node.js ≥ 22 (siehe [`.nvmrc`](.nvmrc)) |
| **Automatisierung** | GitHub Actions für Daten-Updates & CI, Cloudflare-Cron als Auslöser |

## Schnellstart

**Voraussetzungen:** Node.js ≥ 22 und npm.

```bash
# 1. Repository klonen
git clone https://github.com/syphon161/abwaegen.git
cd abwaegen

# 2. Abhängigkeiten installieren
npm install

# 3. Dev-Server starten
npm run dev
```

Der Dev-Server läuft anschließend unter `http://localhost:4321`.

### Build & Tests

```bash
npm run build    # vollständiger Build inkl. Checks und dist-Optimierung
npm test         # Daten-, Encoding-, Kontrast-, Locale- und Sync-Checks
```

> [!TIP]
> Für einen lokalen Build ohne externen Link-Check: `SKIP_LINK_CHECK=1` setzen.

<details>
<summary><b>Wichtige npm-Skripte</b></summary>

<br>

| Befehl | Zweck |
|---|---|
| `npm run dev` | Lokaler Astro-Dev-Server |
| `npm run build` | Datenvalidierung, KI-Summary-Check, Neutralitätsreport, Wahltermin-Check, Astro-Build, OG/Sitemap/Search/RSS, externer Link-Check, Dist-Optimierung |
| `npm run preview` | Build lokal ansehen |
| `npm test` | Datenvalidierung, Encoding, Compass-/Argument-/Brief-Tests, Worker-Cron, WCAG-Kontrast, Locale-Parität, Sync-Validierung |
| `npm run lint` | Neutralitäts-Lint |
| `npm run audit:security` | Sicherheits-Audit |
| `npm run check:ki` | KI-Zusammenfassungen prüfen (Bias-Wörter, Quellen, Seitenangaben) |
| `npm run check:links:internal` | Interne Links im Build prüfen |
| `npm run check:locale` | Sprachstatus gegen `i18n-status.json` prüfen |
| `npm run check:headings` | Heading-Hierarchie prüfen |
| `npm run check:contrast` | WCAG-Kontrast der Design-Tokens prüfen |
| `npm run check:sources` | Quellen aufbereiten und prüfen |
| `npm run test:snapshot` | Startseiten-Snapshot prüfen |
| `npm run test:snapshot:update` | Startseiten-Snapshot aktualisieren |
| `npm run update:wahlen` | Wahltermine aktualisieren |
| `npm run fetch:brief` | Daily Brief holen und aufbereiten |
| `npm run update:taten` | Namentliche Abstimmungen aktualisieren |
| `npm run summarize:programme` | Programm-Zusammenfassungen erzeugen |
| `npm run screenshots` | Screenshots erzeugen |
| `npm run hooks:install` | Pre-push-Hook installieren (führt Build & Tests vor jedem Push aus) |

</details>

> [!IMPORTANT]
> Der Pre-push-Hook (`npm run hooks:install`) führt vor jedem Push `npm run build` und `npm test` aus und blockiert den Push bei einem Fehler.

## Projektstruktur

```text
abwaegen/
├── src/
│   ├── pages/        # Seiten – Deutsch im Root, Locales unter en/, fr/, tr/, es/, it/, pl/, pt/
│   ├── components/   # Wiederverwendbare Astro-Komponenten
│   ├── layouts/      # Globales Layout (Navigation, Footer, Metadaten, Einstellungen)
│   ├── lib/          # Gemeinsame Logik (Compass-Score, Brief-Core, Locale-Routen …)
│   ├── scripts/      # Clientseitige Skripte (Theme, Suche, Teilen, Glossar-Autolink …)
│   ├── data/         # ✓ Autoritative Datenquelle für alle Seiten
│   └── worker.js     # Cloudflare Worker (Assets, Header, Cron, Argument-Check-API)
├── data/             # Spiegel von src/data/ plus generierte Artefakte
├── scripts/          # Datenaufbereitung, Prüfungen und Generatoren
├── public/           # Statische Assets (Fonts, Icons, Marken-Logos, Service Worker)
├── docs/             # Interne Dokumentation (Architektur, Daten, Design, Release …)
├── reports/          # Generierte Prüfberichte (Kontrast, Neutralität …)
├── screenshots/      # Aktuelle UI-Screenshots
├── tests/            # Snapshot-Tests
├── astro.config.mjs  # Astro-Konfiguration (statischer Output)
└── wrangler.toml     # Cloudflare-Worker-Konfiguration (Assets, Cron, AI-Binding)
```

## Architektur & Datenfluss

```mermaid
flowchart LR
    subgraph Quellen["Offene Quellen"]
        A["Bundestag<br/>DIP · Open Data"]
        B["abgeordnetenwatch.de<br/>API v2"]
        C["Bundes- und Landeswahlleiter<br/>Wahltermine"]
    end

    subgraph Pipeline["Daten-Pipeline"]
        S["scripts/<br/>fetch · build · validate · sync"]
    end

    subgraph Daten["Daten im Repo"]
        D["src/data/*.json<br/>autoritativ"]
        E["data/<br/>Spiegel + generierte Artefakte"]
    end

    subgraph Build["Astro-Build (statisch)"]
        F["dist/<br/>HTML · CSS · JS"]
        G["Artefakte<br/>Sitemap · Suche · RSS · OG-Bilder"]
    end

    subgraph Betrieb["Betrieb"]
        H["Cloudflare Worker<br/>Assets + Security-Header"]
        I["Cron 00:00 UTC<br/>→ GitHub Actions"]
    end

    A --> S
    B --> S
    C --> S
    S --> D
    D <--> E
    D --> F
    F --> G
    F --> H
    G --> H
    I --> S
```

1. Scripts holen Daten aus offenen Quellen und aktualisieren `data/` bzw. `src/data/`.
2. Astro importiert die JSON-Dateien zur Build-Zeit und rendert statisches HTML.
3. Build-Scripts erzeugen zusätzlich `sitemap.xml`, Suchindex, RSS und OG-Bilder.
4. Der Cloudflare Worker liefert `dist/` aus, setzt Cache- und Security-Header; ein Cron-Job stößt die Daten-Updates an.

Es gibt keine Nutzerkonten und keine serverseitige Speicherung von Nutzereingaben.

## Daten & Quellen

- **`src/data/` ist die maßgebliche Quelle** – `data/` wird daraus gespiegelt. Details: [`docs/DATA.md`](docs/DATA.md).
- `node scripts/sync-data.mjs` synchronisiert, `node scripts/validate-sync.mjs` prüft die Übereinstimmung (läuft auch in `npm test`).
- Politische Fakten und Wahltermine stammen aus Repo-Daten oder offiziellen Quellen. Fehlt eine Quelle, wird die Lücke markiert statt geraten.
- Datumsformat durchgehend ISO (`YYYY-MM-DD`), alle Pflichtfelder, URLs und Datumsangaben werden im Build validiert.

### Datenquellen für Abstimmungen

| Quelle | Zugang | Nutzung |
|---|---|---|
| [abgeordnetenwatch.de API v2](https://www.abgeordnetenwatch.de/api/v2) | offen, kostenlos, kein API-Key (Lizenz-Meta: CC0 1.0) | Namentliche Abstimmungen (Polls/Votes), z. B. Bundestag 21. Wahlperiode |
| [Bundestag DIP API](https://search.dip.bundestag.de/api/v1) | kostenlos, API-Key nötig ([Hilfe](https://dip.bundestag.de/%C3%BCber-dip/hilfe/api)) | Parlamentarische Dokumente und Vorgänge |
| [Bundestag Open Data](https://www.bundestag.de/services/opendata) | kostenlos, ohne API-Key | Offene Parlamentsdaten |

## Automatische Updates

| Workflow | Zweck | Auslöser |
|---|---|---|
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Checks, Build, Tests, Link-Check, Audits | Push / Pull Request |
| [`.github/workflows/update-brief.yml`](.github/workflows/update-brief.yml) | Daily Brief und Wahltermine aktualisieren | täglich 00:00 UTC |
| [`.github/workflows/update-brief-draft.yml`](.github/workflows/update-brief-draft.yml) | Brief-Entwurf erzeugen | Mo–Fr 00:00 UTC |
| [`.github/workflows/update-taten.yml`](.github/workflows/update-taten.yml) | Namentliche Abstimmungen laden | montags 00:00 UTC |

Alle Workflows lassen sich zusätzlich manuell per „Run workflow“ starten. Schlägt das Brief-Update fehl, wird automatisch ein GitHub-Issue angelegt oder aktualisiert.

## Konfiguration (optional)

<details>
<summary><b>GitHub Actions Secrets</b></summary>

<br>

| Variable | Zweck |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | KI-Zusammenfassungen via Workers AI REST |
| `CLOUDFLARE_API_TOKEN` oder `CF_AI_TOKEN` | KI-Zusammenfassungen via Workers AI REST |
| `CF_PAGES_DEPLOY_HOOK` | Löst nach einem Daten-Commit einen Cloudflare-Pages-Deploy aus |

</details>

<details>
<summary><b>Cloudflare Worker</b></summary>

<br>

```bash
wrangler secret put GITHUB_TOKEN   # Worker-Secret für den Cron-Auslöser
```

Optional als Vars in `wrangler.toml`: `GITHUB_REPO` und `GITHUB_WORKFLOW`.

</details>

Ohne KI-Key laufen die Brief-Jobs rein extraktiv (Titel und Quelltext-Auszug aus den offiziellen RSS-Quellen). Nur mit gesetztem Key wird Cloudflare Workers AI genutzt und Einträge erhalten die Kennzeichnung `KI-Entwurf`.

## KI-Argument-Check

Vorbereitet, standardmäßig **aus**:

- Seite: `/argument-check/` – Eingabe max. 500 Zeichen, keine Speicherung.
- API: `POST /api/argument-check` im Cloudflare Worker (`src/worker.js`), nur aktiv bei `ARGUMENT_CHECK_ENABLED=1`.
- Antworten ausschließlich aus eigenem Datenbestand (`src/data/argument-themen.json`, `src/data/sources.json`); ohne Treffer: „Dazu habe ich keine belegten Quellen.“
- Missbrauchsschutz: Prompt-Injection und Wahlempfehlungen werden abgelehnt, Rate-Limit pro IP (best effort), Eingaben werden nicht gespeichert.

## Sprachen

Deutsch ist die Referenz und vollständig. Die weiteren Sprachen werden schrittweise ergänzt; fehlende Übersetzungen fallen zeilenweise auf Deutsch zurück.

| Sprache | Code | Status |
|---|---|---|
| 🇩🇪 Deutsch | `de` | vollständig (Referenz) |
| 🇬🇧 English | `en` | teilweise |
| 🇫🇷 Français | `fr` | teilweise |
| 🇹🇷 Türkçe | `tr` | teilweise |
| 🇪🇸 Español | `es` | teilweise |
| 🇮🇹 Italiano | `it` | teilweise |
| 🇵🇱 Polski | `pl` | teilweise |
| 🇵🇹 Português | `pt` | teilweise |

Der aktuelle Stand steht in [`src/data/i18n-status.json`](src/data/i18n-status.json); Details unter [`docs/TRANSLATION.md`](docs/TRANSLATION.md).

## Qualität, Sicherheit & Barrierefreiheit

**Automatisierte Prüfungen**

- Datenvalidierung (Pflichtfelder, ISO-Daten, URLs), Encoding- und Sync-Checks
- WCAG-Kontrastcheck aller Design-Tokens in Hell, Dunkel und hohem Kontrast
- Locale-Parität, interne Links, Heading-Hierarchie, Neutralitäts-Lint
- KI-Zusammenfassungs-Check (Bias-Wörter, Quellen, Seitenangaben)
- Dependency- und Security-Audit, Secret-Scan, externer Link-Check

**Sicherheit**

- Strikte Content-Security-Policy (`default-src 'self'`) und Security-Header (nosniff, HSTS, `frame-ancestors 'none'`, Referrer-Policy …)
- Keine externen Requests beim Laden – Schriften, Icons und Assets sind lokal
- Kein Tracking, keine Werbung, keine Nutzerkonten
- Der Argument-Check speichert keine Eingaben

**Barrierefreiheit**

- Vollständige Tastaturbedienung, Skip-Link, sichtbarer Fokus
- `prefers-reduced-motion` wird respektiert, Touch-Ziele ≥ 44 px
- Hell-/Dunkelmodus, hoher Kontrast und einstellbare Textgröße
- Kontrast-Checks laufen in Tests und CI mit

## Deployment

Die Website ist ein statischer Astro-Build, ausgeliefert über Cloudflare Workers:

1. Änderung auf einem Branch entwickeln.
2. `npm test` und `npm run build` lokal prüfen.
3. Pull Request öffnen – CI muss grün sein.
4. Merge nach `main`.
5. Cloudflare Workers Builds deployt den aktuellen `main`-Stand (`wrangler.toml`, Worker `src/worker.js`, Assets `dist/`).

Details, Rollback und Daten-Updates: [`docs/RELEASE.md`](docs/RELEASE.md).

## Mitmachen

Jede Hilfe ist willkommen – Korrekturen, Übersetzungen, Quellen, neue Parteien, Doku oder Code.

1. **Forken** und einen Branch anlegen: `git checkout -b mein-beitrag`
2. **Ändern** und lokal prüfen: `npm test` und `npm run build`
3. **Committen**, in deinen Fork pushen und einen **Pull Request gegen `main`** öffnen.

Bitte beachte dabei:

- **Neutralität:** gleiche Regeln und gleicher Umfang für alle Parteien, keine Wahlempfehlung, keine Parteifarben als UI-Akzent.
- **Quellenpflicht:** jede inhaltliche Änderung mit Quell-URL und Datum belegen; Lücken markieren statt raten.
- **Sprache:** Texte auf Deutsch mit echten Umlauten, UTF-8.

Die verbindlichen Regeln stehen in [`AGENTS.md`](AGENTS.md); für neue Parteien gibt es [`docs/NEW_PARTY.md`](docs/NEW_PARTY.md).

**Fehler gefunden?** Der Korrekturprozess ist unter `/korrekturen/` beschrieben – oder direkt ein [Issue](https://github.com/syphon161/abwaegen/issues) öffnen.

## Dokumentation

| Dokument | Inhalt |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Aufbau und Datenfluss |
| [`docs/DATA.md`](docs/DATA.md) | Datenformate und Validierung |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Design-System und Tokens |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Getroffene Entscheidungen |
| [`docs/TRANSLATION.md`](docs/TRANSLATION.md) | Sprachen und Übersetzungsstatus |
| [`docs/NEW_PARTY.md`](docs/NEW_PARTY.md) | Eine neue Partei ergänzen |
| [`docs/RELEASE.md`](docs/RELEASE.md) | Release- und Deployment-Ablauf |
| [`docs/POST_LAUNCH.md`](docs/POST_LAUNCH.md) | Checkliste vor dem Launch |

## Zitation

Wenn du Abwägen als Quelle nutzt, zitiere das Projekt bitte über [`CITATION.cff`](CITATION.cff) – GitHub bietet dafür direkt „Cite this repository“ an.

<div align="center">

---

**Politik verstehen. Selbst entscheiden.**

Gebaut mit [Astro](https://astro.build) und [Tailwind CSS](https://tailwindcss.com) ·
Daten aus offenen Quellen · Kein Tracking.

Wenn dir das Projekt hilft, lass gern einen ⭐ da.

</div>
