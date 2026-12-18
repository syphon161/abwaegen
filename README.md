<div align="center">

<img src="public/assets/waage.svg" alt="Waage – Symbol für Abwägen" width="220" />

# Abwägen

### Erst abwägen, dann wählen.

**Nicht neutral behauptet. Prüfbar gemacht.**

Eine quelloffene, statische Informations-Website für politische Themen und Wahlen in Deutschland.  
Abwägen zeigt Informationen mit Quellen, gleichen Regeln und sichtbaren Lücken – ohne Wahlempfehlung, ohne Werbung, ohne Tracking.

[Live](https://abwaegen.de) · [GitHub](https://github.com/syphon161/abwaegen) · [Issues / Feedback](https://github.com/syphon161/abwaegen/issues) · [Regeln](https://abwaegen.de/regeln/) · [Neutralität prüfen](https://abwaegen.de/neutralitaet/)

</div>

## Worum es bei Abwägen geht

Politische Informationen sind oft laut, schnell und schwer einzuordnen. Abwägen versucht deshalb etwas anderes: nicht überzeugen, sondern nachvollziehbar machen.

Die Seite sammelt und ordnet politische Informationen so aufbereitet, dass Menschen selbst prüfen können, was gesagt wird, woher es kommt und was davon belegt ist. Statt eines Neutralitäts-Versprechens setzt Abwägen auf eine offene Methode: gleiche Regeln für alle, offene Quellen, sichtbare Lücken und öffentliche Korrekturen.

## Grundsätze

1. **Kein Neutralitäts-Siegel.** Perspektiven werden nicht versteckt. Stattdessen wird transparent gemacht, wie ausgewählt und eingeordnet wird.
2. **Gleiche Regeln.** Gleicher Maßstab, gleiche Felder, gleicher Platz für vergleichbare Inhalte.
3. **Offene Quellen.** Aussagen werden mit Quelle, Datum und Kontext versehen.
4. **Sichtbare Lücken.** Was fehlt oder unklar ist, wird markiert und nicht überspielt.
5. **Öffentliche Korrektur.** Fehler und mögliche Verzerrungen können gemeldet werden und werden nachvollziehbar korrigiert.

Kurz gesagt: keine Wahlempfehlung, keine Werbung, kein Tracking.

## Was es auf der Website gibt

- **Startseite:** kurzer Einstieg mit Leitbild, „So funktioniert’s“ (Quelle → Einordnung → Prüfung), aktuellem Brief-Teaser, nächster Wahl mit Countdown und einem Prüfstand mit Kennzahlen.
- **Daily Brief:** kuratierte politische Einordnungen mit Primärquellen, Datum und Prüfstatus.
- **Wahlen:** amtliche Wahltermine und Ergebnisse, darunter Bundestagswahl 2025 (Bundesländer/Wahlkreise) sowie letzte Landtagswahlen je Bundesland mit amtlichen Quellen.
- **Parteien:** 15 Parteien im gleichen Raster (Position, Kosten/Umsetzung, Machbarkeit, Kritik, Faktencheck, Quellen). Dazu Landeswerte/Links zu Landesverbänden und Landesprogrammen, damit Unterschiede zwischen Bundes- und Landesebene sichtbar werden.
- **Argumente:** Pro- und Contra-Argumente mit Quellen, Einordnung und Zitier-Export (Text/BibTeX/CSL-JSON).
- **Wahlkompass:** lokaler Vergleich auf Basis von Thesen. Keine Empfehlung, keine Speicherung der Antworten auf dem Server.
- **Quellen-Transparenz:** Quellenregeln, Quellenprofile/-Check, Quellen-Blacklist und sichtbare Warnhinweise bei problematischen Quellen.
- **Vertrauen & Transparenz:** Regeln, Methodik, Neutralitäts-Prüfstand, Korrekturen/Änderungsverlauf, KI-Transparenz, Einstellungen.
- **Barrierefreiheit & Datenschutz:** eigene Seiten für Barrierefreiheit, Datenschutz, Impressum und Einstellungen.

## Sprachen

Die Website ist mehrsprachig verfügbar:

- Deutsch
- English
- Français
- Türkçe
- Español
- Italiano
- Polski

Die Sprachauswahl ist über das Globus-Menü im Header erreichbar. Übersetzungen sollen den Sinn klar und natürlich vermitteln (nicht Wort-für-Wort).

## Technik

- **Framework:** [Astro](https://astro.build/) (statischer Output)
- **Styling:** eigenes CSS mit Design-Tokens (Farben, Abstände, Typografie, Radien, Schatten)
- **Schriften:** lokal gehostete WOFF2-Dateien (Source Serif 4 für Überschriften, IBM Plex Sans für Text/UI)
- **PWA:** Manifest + Service Worker
- **Datenschutzfreundlich:** keine Werbung, kein Tracking
- **Deployment:** Cloudflare (statisches `dist/`)

## Lokal starten

Voraussetzung: Node.js (empfohlen: aktuelle LTS-Version) und npm.

```bash
npm install
npm run dev
```

Danach läuft die Seite lokal im Astro-Dev-Server.

Weitere nützliche Befehle:

```bash
npm run build    # Produktionsbuild + Sitemap
npm run preview  # lokalen Preview-Server starten
```

## Mitmachen und Fehler melden

Fehler, fehlende Quellen oder mögliche Verzerrungen kannst du öffentlich melden. Am hilfreichsten ist eine Meldung mit:

- Link zur betroffenen Seite
- kurzer Beschreibung des Problems
- wenn möglich einer besseren Primärquelle

Meldung erstellen: [GitHub Issues](https://github.com/syphon161/abwaegen/issues)

## Hinweise zur Transparenz

- Abwägen ist ein unabhängiges Informationsprojekt.
- Inhalte werden mit Quellen und Prüfhinweisen veröffentlicht.
- KI kann bei Entwürfen oder Struktur helfen, wird aber nicht ungeprüft als Tatsache übernommen. Details: [KI-Transparenz](https://abwaegen.de/ki-transparenz/).
- Für Barrieren, Fehler oder Korrekturen gibt es öffentliche Meldewege.

## Credits

Danke an die Mitwirkenden, deren Beiträge in das Projekt eingeflossen sind:

- [@Vibes-repos](https://github.com/Vibes-repos) für Beiträge aus [PR #10](https://github.com/syphon161/abwaegen/pull/10) (SEO/Meta-Verbesserungen, strukturierte Daten, Sitemap/Robots, Zitat-Button/Sharing-Verbesserungen, PWA-/Icon-Anpassungen; selektiv in `main` übernommen)

## Lizenz

Dieses Repository steht unter der [MIT-Lizenz](LICENSE).
