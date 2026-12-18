# Mitwirken bei Abwägen

Danke, dass du mithilfst! Abwägen ist ein offenes, quellenbasiertes Informationsprojekt. Beiträge zu Inhalten, Design, Barrierefreiheit oder Technik sind willkommen.

## Schnellstart

```bash
npm ci
npm run dev     # http://localhost:4321
npm run build   # Produktionsbuild + Sitemap
npm test        # node --test
```

Vor einem Pull Request bitte `npm run build` und `npm test` lokal laufen lassen.

## Fehler melden

Nutze die [Issues](https://github.com/syphon161/abwaegen/issues) oder die Vorlagen im Repository. Hilfreich sind:

- Link zur betroffenen Seite
- kurze Beschreibung des Problems
- wenn möglich eine bessere **Primärquelle** (URL + Datum)
- Browser/Gerät bei Darstellungsproblemen

Bitte keine Sicherheitslücken öffentlich posten – siehe [SECURITY.md](SECURITY.md).

## Inhaltliche Regeln

- **Quellenpflicht:** Politische Aussagen brauchen eine nachvollziehbare Quelle mit Datum.
- **Primärquellen bevorzugen:** Gesetze, Parlamentsdokumente, Programme, amtliche Statistik.
- **Keine Wahlempfehlung:** Keine Partei wird bewertet oder empfohlen.
- **Gleiche Regeln:** Parteien und Argumente bekommen dasselbe Format und denselben Raum.
- **Lücken sichtbar machen:** Fehlendes wird markiert, nicht durch Vermutungen ersetzt.
- **KI-Kennzeichnung:** Maschinell erstellte Entwürfe werden markiert und geprüft.

## Pull Requests

1. Fork anlegen und Branch von `main` erstellen.
2. Kleine, nachvollziehbare Änderungen – ein PR pro Thema.
3. PR-Beschreibung: Was, warum, wie getestet.
4. Screenshots bei UI-Änderungen (hell und dunkel).
5. Keine Secrets, keine Tracking-Skripte, keine neuen externen Laufzeit-Abhängigkeiten ohne Begründung.

### Checkliste

- [ ] `npm run build` läuft
- [ ] `npm test` läuft
- [ ] Links und Quellen geprüft
- [ ] Bei UI: 390 px und 1440 px angesehen, Hell/Dunkel
- [ ] Bei Text: Rechtschreibung und deutsche Schreibweise

## Sprachen

Die Seite ist mehrsprachig (DE/EN/FR/TR/ES/IT/PL). Übersetzungen sollen den Sinn vermitteln, nicht wortwörtlich sein. Neue Seiten bitte in allen Sprachordnern anlegen (oder als fehlend markieren).

## Gestaltung

- Design-Tokens aus `public/styles.css` verwenden (`--color-*`, `--space-*`, `--radius-*`).
- Keine externen Schriften/Skripte einbinden.
- Barrierefreiheit ist Pflicht: Tastaturbedienung, Fokus, Kontrast, `prefers-reduced-motion`.

## Lizenz

Mit einem Beitrag stimmst du der Veröffentlichung unter der MIT-Lizenz dieses Repositories zu.
