<div align="center">

# ⚖ POLITIX

### Politik verstehen. Selbst entscheiden.

**Nicht neutral behauptet. Prüfbar gemacht.**

Eine quelloffene Informations-Website für politische Themen und Wahlen in Deutschland.

[Live](https://politix.syphon161.workers.dev) · [Issues](https://github.com/syphon161/politix/issues) · [Charta](https://politix.syphon161.workers.dev/charta/)

</div>

---

> **Unser Grundsatz:** Niemand ist völlig neutral. Deshalb behauptet Politix keine Neutralität als Label — sondern macht sie prüfbar.

**Das Neutralitäts-Konzept (kurz):**
1. **Kein Neutralitäts-Siegel** — Perspektive wird nicht geleugnet.
2. **Gleiche Regeln** — gleicher Maßstab, gleiche Felder, gleicher Platz.
3. **Offene Quellen** — jede Aussage mit Quelle, Datum, Kontext.
4. **Sichtbare Lücken** — Fehlendes wird markiert, nicht versteckt.
5. **Öffentliche Korrektur** — Fehler werden dokumentiert, nicht still gelöscht.

Politix bereitet politische Informationen nachvollziehbar auf – ohne Wahlempfehlungen, Werbung oder Tracking. Aussagen sind mit Quellen, Datum und Prüfstatus verknüpft. Parteien und Positionen werden nach denselben Regeln dargestellt. Der Prüfstand ist öffentlich: [Neutralität prüfen](https://politix.syphon161.workers.dev/neutralitaet/).

## Was drin ist

| Bereich | Status |
| --- | --- |
| **Daily Brief** | Kuratierte Briefings mit Primärquellen, Datum und Prüfstatus (inkl. DIP-Adapter). |
| **Wahlen** | Termine/Ergebnisse mit amtlichen Quellenlinks. |
| **Parteien** | Vergleich im gleichen Raster mit Programm-Links. |
| **Argumente** | Pro/Contra mit Quellen und Zitier-Export (Text/BibTeX/CSL-JSON). |
| **Wahlkompass** | Lokaler Vergleich auf Basis von Thesen: keine Empfehlung, keine Speicherung. |
| **Transparenz** | Charta, Methodik, Quellen, Neutralitäts-Report, Korrektur-/Änderungsverlauf, KI-Transparenz. |

## Prinzipien

- **Prüfbarkeit statt Versprechen:** Neutralität wird nicht behauptet, sondern überprüfbar gemacht.
- **Gleiche Regeln für alle:** einheitliches Raster/Formate.
- **Quellen sichtbar:** Beleg, Datum, Prüfstatus direkt am Inhalt.
- **Keine Wahlempfehlung:** Einordnung statt Empfehlung.
- **Datensparsam:** keine Konten, kein Tracking, keine Werbung.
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

Optionaler Quellenimport als Entwurfsdatei (überschreibt keine veröffentlichten Daten):

```bash
npm run fetch:brief
```

## Technik

- Astro (static output) + TypeScript-Datenmodell
- Keine Tracking-Skripte, keine externen Laufzeit-Abhängigkeiten im Browser
- PWA: Manifest + Service Worker (lokaler Cache)
- Security-Header über `public/_headers`

## Status / offene Punkte

- Inhalte sind quellenbasiert veröffentlicht und werden laufend aktualisiert/korrigiert.
- Automatische Live-Anbindung amtlicher Feeds ist als Workflow/Adapter vorbereitet, aber noch kein vollständig redaktioneller Auto-Publish.
- Externes WCAG-Audit steht noch aus (Selbstprüfung dokumentiert).
- Impressum/Betreiberangaben müssen vor produktivem Betrieb vervollständigt werden.

## Mitwirken

Fehler oder mögliche Schieflagen bitte mit Seite, kurzer Beschreibung und möglichst Primärquelle melden: [GitHub Issues](https://github.com/syphon161/politix/issues).

Danke an [@silasnetwin](https://github.com/silasnetwin) für Issues und die erste PR.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt.
