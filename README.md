<div align="center">

# ABWÄGEN

### Politik verstehen. Selbst entscheiden.

**Nicht neutral behauptet. Prüfbar gemacht.**

Quelloffene, statische Informations-Website für politische Themen und Wahlen in Deutschland.

![Astro](https://img.shields.io/badge/Astro-7-ff5d01?logo=astro&logoColor=white)
![Static](https://img.shields.io/badge/output-static-1f4f82)
![No Tracking](https://img.shields.io/badge/tracking-none-2f6a4f)
![Languages](https://img.shields.io/badge/DE%20%7C%20EN%20%7C%20FR%20%7C%20TR-1f4f82)

[Live](https://abwaegen.de) · [Issues](https://github.com/syphon161/abwaegen/issues) · [Regeln](https://abwaegen.de/regeln/) · [Neutralität prüfen](https://abwaegen.de/neutralitaet/)

<img src="docs/screenshot-home.png" alt="Startseite von Abwägen" width="880" />

</div>

## Grundsatz

Niemand ist völlig neutral. Deshalb behauptet Abwägen keine Neutralität als Label, sondern macht Entscheidungen prüfbar:

1. **Kein Neutralitäts-Siegel:** Perspektive wird nicht geleugnet.
2. **Gleiche Regeln:** gleicher Maßstab, gleiche Felder, gleicher Platz.
3. **Offene Quellen:** Aussagen mit Quelle, Datum und Kontext.
4. **Sichtbare Lücken:** Fehlendes wird markiert, nicht versteckt.
5. **Öffentliche Korrektur:** Fehler werden dokumentiert, nicht still gelöscht.

Keine Wahlempfehlung, keine Werbung, kein Tracking.

## Aktueller Umfang

- **Daily Brief:** kuratierte Einträge mit Primärquellen, Datum und Prüfstatus (DIP-Adapter als Entwurf).
- **Wahlen:** amtliche Wahltermine/Ergebnisse, BTW-2025-Ergebnisse je Bundesland und Partei, schematische Wahlkreis-Karte + filterbare Tabelle (299 Wahlkreise), letzte Landtagswahl je Bundesland mit amtlicher Quelle.
- **Parteien:** 15 Parteien im gleichen Raster (Position, Kosten, Machbarkeit, Kritik, Faktencheck, Quelle), BTW-2025-Landeswerte pro Partei, Bundesland-Auswahl mit Links zu Landesverbänden/Landesprogrammen und Hinweis zum Vergleich mit dem Bundesprogramm.
- **Argumente:** Pro/Contra mit Quellen, Einordnung und Zitier-Export (Text/BibTeX/CSL-JSON).
- **Wahlkompass:** lokaler Vergleich auf Basis von Thesen (keine Empfehlung, keine Speicherung).
- **Quellen-Transparenz:** Quellenregeln, Quellenprofile/Check (Häufigkeit + Score), Quellen-Blacklist, sichtbare Warnhinweise bei problematischen Quellen.
- **Vertrauen/Transparenz:** Regeln, Methodik, Neutralitäts-Prüfstand, Korrektur-/Änderungsverlauf, KI-Transparenz, Einstellungen.
- **Technik/UX:** DE/EN/FR/TR (Sprachmenü per Globe-Icon), statisch (Astro), PWA (Manifest + Service Worker), ohne Tracking.

## Architektur

```text
src/
  layouts/Base.astro      gemeinsames Layout: Kopf, Navigation, Footer, SEO-Meta
  pages/                  eine .astro-Datei pro Route (DE, EN, FR, TR)
  data/                   Inhalte als JSON + Schema (Parteien, Brief, Wahlen, Thesen …)
  scripts/site.js         Theme, Menüs, Textgröße, Scroll-Reveal, Fortschrittsbalken
  styles.css              Einstieg in das Designsystem
public/
  styles.css              Design-Tokens und Komponenten-Styles
  fonts/                  selbst gehostete Schriften (kein externer Request)
  sw.js · manifest        PWA / Offline-Cache
scripts/                  Daten-, Audit- und Sitemap-Werkzeuge
test/                     node --test
```

Grundprinzip: **Inhalte kommen aus JSON-Daten**, die Seiten rendern sie statisch. Es gibt kein Backend und keine Datenbank.

## Daten & Quellen

- Amtliche Quellen: Bundestag/DIP, Bundeswahlleiterin, Landeswahlleitungen, Statistisches Bundesamt.
- Parteiprogramme und Positionspapiere als Primärquelle, jeweils mit Datum und Kontext.
- Sekundärquellen sind als solche gekennzeichnet.
- Unsichere oder fehlende Belege werden sichtbar markiert statt ergänzt.

Mehr dazu: [Regeln](https://abwaegen.de/regeln/) · [Methodik](https://abwaegen.de/methodik/) · [Quellen](https://abwaegen.de/quellen/)

## Lokal entwickeln

```bash
npm ci
npm run dev
```

Standardmäßig läuft die Seite danach unter <http://localhost:4321/>.

### Checks

```bash
npm run build          # Astro-Build + Sitemap
npm test               # node --test
npm run lint:neutrality
npm run report:neutrality
```

Optionaler DIP-Entwurf (überschreibt keine veröffentlichten Daten): `npm run fetch:brief`

## Deployment

Die Seite ist statisch und läuft z. B. auf Cloudflare Workers/Pages:

- Build-Kommando: `npm run build`
- Output: `dist/`
- `wrangler.jsonc` verweist auf `./dist` als statische Assets
- Domain in `astro.config.mjs` (`site`) anpassen – Canonical, hreflang, Open Graph und Sitemap ziehen automatisch nach.

## Barrierefreiheit

- Semantische Struktur, Tastaturbedienung, sichtbare Fokus-Indikatoren
- Hell-/Dunkelmodus und hoher Kontrast, einstellbare Textgröße in den Einstellungen
- Animationen respektieren `prefers-reduced-motion`
- Ein externes WCAG-Audit steht noch aus (Selbstprüfung dokumentiert)

## Zitieren

Beiträge können direkt auf der Seite kopiert werden (Zitieren-Button). Für Referate gilt: möglichst die **Primärquelle** zitieren, auf die Abwägen verlinkt.

```text
Abwägen: „Titel des Beitrags“. Online: https://abwaegen.de/… (abgerufen am TT.MM.JJJJ).
```

## Mitwirken

Fehler oder mögliche Verzerrungen bitte mit Seite, kurzer Beschreibung und möglichst Primärquelle melden: [GitHub Issues](https://github.com/syphon161/abwaegen/issues).

## Credits

- [@silasnetwin](https://github.com/silasnetwin) – Issues, erste PR und Vorlage/Ideen für SEO-/Sharing-Verbesserungen (Canonical/OG/Twitter-Meta, JSON-LD, Sitemap-Generierung, Zitier-Button; angepasst als Cherry-Pick aus [PR #10](https://github.com/syphon161/abwaegen/pull/10) übernommen).

## Status / Hinweise

- Inhalte sind quellenbasiert und werden laufend aktualisiert/korrigiert.
- Automatische Live-Anbindung amtlicher Feeds ist als Adapter/Workflow vorbereitet, aber kein vollautomatischer Publish.
- Externes WCAG-Audit steht noch aus (Selbstprüfung dokumentiert).
- Impressum/Betreiberangaben müssen vor produktivem Betrieb vervollständigt werden.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt.
