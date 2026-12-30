# Architektur

## Überblick
Abwägen ist eine statische Astro-Website (Output: `dist/`) ohne serverseitige Nutzerkonten.

## Struktur
- `src/pages/`: Seiten (DE im Root, Locales unter `en/`, `fr/`, `tr/`, `es/`, `it/`, `pl/`)
- `src/layouts/Base.astro`: globales Layout (Head/SEO, Navigation, Footer, Einstellungen, Suche, Theme)
- `src/components/`: wiederverwendbare Komponenten
- `src/styles/global.css`: globales Styling und Design-Tokens
- `src/scripts/`: clientseitige Skripte (Theme, Suche, Teilen, Glossar-Autolink etc.)
- `src/data/`: inhaltliche JSON-Daten (Brief, Parteien, Argumente, Wahlen, Themen, Glossar etc.)
- `data/`: Pipeline-Ausgaben und Quell-Eingaben (z. B. `wahlen.json`, `brief.json`, Programm-Summaries, Bias-Liste)
- `scripts/`: Build-, Daten- und Prüfscripts
- `public/`: statische Assets (Fonts, Icons, Bilder, Manifest, SW)

## Datenfluss
1. Datenquellen/JSON liegen in `src/data/` bzw. werden durch Scripts in `data/`/`src/data/` aktualisiert.
2. Astro-Seiten importieren JSON zur Build-Zeit und rendern statisches HTML.
3. Build-Scripts erzeugen zusätzlich Artefakte (`sitemap.xml`, `search-index.json`, `brief/feed.xml`, OG-Bilder, optimierte Assets).
4. Cloudflare Worker (`src/worker.js`) liefert `dist/` aus und setzt Cache/Security-Header; Cron kann Daten-Update auslösen.

## i18n / Navigation
- Sprache wird über Pfadpräfix gesteuert (`/`, `/en/`, ...).
- `Base.astro` bildet Navigation, Sprachumschalter und hreflang-Alternates.
- Inhalte sollen pro Sprache sinngleich und neutral sein; Fakten/Termine nur aus Repo-Daten oder offiziellen Quellen.
