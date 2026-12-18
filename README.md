<div align="center">

# ⚖ POLITIX

### Politik verstehen. Selbst entscheiden.

**Neutral · Belegt · Prüfbar**

Eine quelloffene Informations-Website für politische Themen und Wahlen in Deutschland.

[Live](https://politix.syphon161.workers.dev) · [Issues](https://github.com/syphon161/politix/issues) · [Charta](https://politix.syphon161.workers.dev/charta/)

</div>

---

> **Unser Grundsatz:** Perfekte Neutralität gibt es nicht. Deshalb machen wir unsere Methode prüfbar.

Politix bereitet politische Informationen nachvollziehbar auf – ohne Wahlempfehlungen, Werbung oder Tracking. Aussagen sind mit Quellen, Datum und Prüfstatus verknüpft. Parteien und Positionen werden nach denselben Regeln dargestellt.

## Was drin ist

| Bereich | Status |
| --- | --- |
| **Daily Brief** | Datengetriebene Briefings mit Primärquellen/Prüfstatus (Demo-Daten + Draft-Adapter für DIP). |
| **Wahlen** | Termine/Ergebnisse mit amtlichen Quellenlinks. |
| **Parteien** | Vergleich im gleichen Raster mit Programm-Links. |
| **Argumente** | Pro/Contra mit Quellen und Zitier-Export (Text/BibTeX/CSL-JSON). |
| **Wahlkompass** | Lokales Lernwerkzeug, keine Empfehlung, keine Speicherung. |
| **Transparenz** | Charta, Methodik, Quellen, Neutralitäts-Report, Korrektur-/Änderungsverlauf, KI-Transparenz. |

## Prinzipien

- **Gleiche Regeln für alle:** einheitliches Raster/Formate.
- **Quellen sichtbar:** Beleg, Datum, Prüfstatus direkt am Inhalt.
- **Keine Wahlempfehlung:** Einordnung statt Empfehlung.
- **Datensparsam:** keine Konten, kein Tracking, keine Werbung.
- **KI transparent:** Entwürfe markiert, Veröffentlichung nur mit Quellenprüfung.
- **Korrekturen öffentlich:** Änderungen/Fehler nachvollziehbar dokumentiert.

## Lokal entwickeln

```bash
npm ci
npm run dev
```

Build/Checks:

```bash
npm run build
npm test
npm run lint:neutrality
npm run report:neutrality
```

Optionaler Quellen-Draft (Issue #2, überschreibt keine veröffentlichten Daten):

```bash
npm run fetch:brief
```

## Technik

- Astro (static output) + TypeScript-Datenmodell
- Keine Tracking-Skripte, keine externen Laufzeit-Abhängigkeiten im Browser
- PWA: Manifest + Service Worker (lokaler Cache)
- Security-Header über `public/_headers`

## Status / offene Punkte

- Inhalte sind als **Prototyp** gekennzeichnet, bis redaktionell final geprüft.
- Automatische Live-Anbindung amtlicher Feeds ist als Workflow/Adapter vorbereitet, aber noch kein vollständig redaktioneller Auto-Publish.
- Externes WCAG-Audit steht noch aus (Selbstprüfung dokumentiert).
- Impressum/Betreiberangaben müssen vor produktivem Betrieb vervollständigt werden.

## Mitwirken

Fehler oder mögliche Schieflagen bitte mit Seite, kurzer Beschreibung und möglichst Primärquelle melden: [GitHub Issues](https://github.com/syphon161/politix/issues).

Danke an [@silasnetwin](https://github.com/silasnetwin) für Issues und die erste PR.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt.
