<div align="center">

# POLITIX

### Politik verstehen. Selbst entscheiden.

**Nicht neutral behauptet. Prüfbar gemacht.**

Quelloffene, statische Informations-Website für politische Themen und Wahlen in Deutschland.

[Live](https://politix.syphon161.workers.dev) · [Issues](https://github.com/syphon161/politix/issues) · [Regeln](https://politix.syphon161.workers.dev/regeln/) · [Neutralität prüfen](https://politix.syphon161.workers.dev/neutralitaet/)

</div>

## Grundsatz

Niemand ist völlig neutral. Deshalb behauptet Politix keine Neutralität als Label, sondern macht Entscheidungen prüfbar:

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

## Mitwirken

Fehler oder mögliche Verzerrungen bitte mit Seite, kurzer Beschreibung und möglichst Primärquelle melden: [GitHub Issues](https://github.com/syphon161/politix/issues).

## Credits

- [@silasnetwin](https://github.com/silasnetwin) - Issues, erste PR und Vorlage/Ideen für SEO-/Sharing-Verbesserungen (Canonical/OG/Twitter-Meta, JSON-LD, Sitemap-Generierung, Zitier-Button; angepasst als Cherry-Pick aus [PR #10](https://github.com/syphon161/politix/pull/10) übernommen).

## Lokal entwickeln (kurz)

```bash
npm ci
npm run dev
```

Checks: `npm run build` · `npm test` · `npm run lint:neutrality` · `npm run report:neutrality`

Optionaler DIP-Entwurf (überschreibt keine veröffentlichten Daten): `npm run fetch:brief`

## Technik

- Astro (static output) + TypeScript/JSON-Daten
- Keine Tracking-Skripte, keine externen Laufzeit-Abhängigkeiten im Browser
- PWA: Manifest + Service Worker (lokaler Cache)
- Security-Header über `public/_headers`

## Status / Hinweise

- Inhalte sind quellenbasiert und werden laufend aktualisiert/korrigiert.
- Automatische Live-Anbindung amtlicher Feeds ist als Adapter/Workflow vorbereitet, aber kein vollautomatischer Publish.
- Externes WCAG-Audit steht noch aus (Selbstprüfung dokumentiert).
- Impressum/Betreiberangaben müssen vor produktivem Betrieb vervollständigt werden.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt.
