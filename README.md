# Politix

**Politik verstehen. Selbst entscheiden.**

Politix ist ein unabhängiges, quelloffenes Informationsprojekt für politische Themen und Wahlen in Deutschland.  
Ziel: politische Informationen nachvollziehbar, vergleichbar und prüfbar machen – ohne Wahlempfehlung, ohne Werbung, ohne Tracking.

## Was drin ist

- **Daily Brief** – aktuelle politische Themen kurz eingeordnet, mit Quellen und Kontext. Die Beiträge tragen immer das heutige Datum (relative Aktualisierung).
- **Wahlen** – bevorstehende und abgeschlossene Wahlen mit amtlichen Quellen und Ergebnissen.
- **Parteien-Atlas** – Parteipositionen im gleichen Themenraster, direkt vergleichbar.
- **Argumente** – Pro/Contra-Debatten mit Belegen und gleich viel Raum für beide Seiten.
- **Wahlkompass** – eigene Positionen mit Parteipositionen abgleichen (keine Wahlempfehlung).
- **Politik-Check** – persönliche Themenschwerpunkte reflektieren (lokal im Browser).
- **Neutralität prüfen** – offener Report mit Kennzahlen, Checks und Methodik.
- **Suche** – durchsucht Briefs, Parteien, Argumente, Wahlen, Thesen und Seiten (Strg + K).
- **Transparenz-Seiten** – Charta, Methodik, Quellen, Korrekturen, KI-Transparenz, Datenschutz.

## Prinzipien

- Gleiche Regeln für alle Parteien und Positionen
- Quellen sichtbar und nachvollziehbar
- Keine Wahlempfehlungen
- Datensparsam: keine Konten, kein Tracking, keine Werbung
- KI transparent kennzeichnen
- Fehler offen korrigieren

## Design & Motion

- Eigenes Token-Designsystem, eine Akzentfarbe, editoriale Typografie (Inter + Newsreader), Hell/Dunkel.
- Scroll-Animationen mit `IntersectionObserver` + CSS (nur `transform`/`opacity`): gestaffeltes Einblenden, hochzählende Zahlen, Hero-Parallax, Sticky-Ablauf, Scroll-Fortschrittsbalken.
- `prefers-reduced-motion` schaltet alle Animationen ab.
- Print-Styles für Referate.

## Zitieren

Im Daily Brief und unter Argumente gibt es einen **Zitieren**-Button, der einen fertigen Quellennachweis (Titel, Datum, URL, Abrufdatum) in die Zwischenablage kopiert. Für Referate bitte zusätzlich die verlinkte Primärquelle prüfen und zitieren.

## Entwicklung

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## SEO & Deployment

Die Seite läuft aktuell unter **https://politix.syphon161.workers.dev/**.

- **Eine Quelle für die Domain:** `src/data/seo-routes.json` (`siteUrl`). Wenn die gekaufte Domain kommt, nur dort ändern – oder beim Build `SITE_URL=https://neue-domain.de npm run build` setzen.
- **Build erzeugt echte Seiten pro Route:** `vite build` schreibt danach mit `scripts/generate-seo.mjs` für jede Route eine eigene HTML-Datei (mit eigenem Title, Description, Canonical, Open Graph, Twitter Card und JSON-LD). Zusätzlich entstehen `sitemap.xml`, `robots.txt` und ein `noindex`-404.
- **Runtime:** `usePageMeta` aktualisiert Title/Description/Canonical/OG beim Navigieren innerhalb der App.
- **Open Graph:** Das 1200×630-Vorschaubild ist `public/og.png`; die OG-URLs sind absolut.
- **Nach dem Domainwechsel:** Google Search Console einrichten, Domain bestätigen und `https://<domain>/sitemap.xml` einreichen.
- Die alte `_redirects`-SPA-Weiterleitung wurde entfernt, damit die vorgerenderten Routen nicht überschrieben werden; unbekannte Pfade landen auf `404.html` (die App läuft dort weiter).

### Cloudflare-Deployment

`wrangler.jsonc` ist eingerichtet: statische Assets aus `./dist`, unbekannte Pfade werden als `404.html` ausgeliefert.

- **Workers Builds (Git):** Repository verbinden, Build-Kommando `npm run build`, Deploy-Kommando `npx wrangler deploy`.
- **Manuell:** `npm run build` und danach `npx wrangler deploy`.
- **Eigene Domain:** später in Cloudflare unter Workers → Domains & Routes hinzufügen und `siteUrl` in `src/data/seo-routes.json` anpassen.
- `_headers` setzt Sicherheitsheader (CSP, HSTS, nosniff, …) für die ausgelieferte Seite.

## Stack

- React + Vite (static build)
- Kein Backend erforderlich
- Keine externen Tracking- oder Werbe-Skripte

## Status

Prototyp / Demo-Datensatz. Inhalte dienen der Demonstration des Produkts und müssen vor öffentlicher Nutzung redaktionell gegen Primärquellen geprüft werden.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt.
