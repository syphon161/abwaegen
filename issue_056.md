# Issue: Locale-Startseiten (fr/it/es/pl/pt) enthalten deutsche Inhalte / falsche Routen

**Problem:** Mehrere Locale-Startseiten (`src/pages/fr/index.astro`, `src/pages/it/index.astro` und ggf. weitere Locale-Indexseiten) enthalten derzeit Inhalte/Struktur der deutschen Startseite. Im Diff sind u. a. deutsche Texte, falsche Importpfade (`../` statt `../../`) und deutsche Routen wie `/brief/` statt `/fr/brief/` bzw. `/it/brief/` sichtbar.

**Auswirkung:** Nutzer sehen auf Locale-Seiten deutsche Inhalte oder falsche Links. Das bricht Sprachkonsistenz und Navigation und kann zu falschen Erwartungen führen.

**Vorschlag:**
- Betroffene Locale-Startseiten gegen die korrekten Locale-Vorlagen prüfen.
- Importpfade, Locale-Strings, interne Links und Metadaten je Sprache korrigieren.
- Sicherstellen, dass `alt*`-Links und Sprachumschalter weiterhin korrekt bleiben.
- Nach Fix `npm run check:locale` und Build/Test laufen lassen.

**Akzeptanzkriterien:**
- [ ] `fr/it/es/pl/pt` Startseiten haben sprachlich korrekte Inhalte
- [ ] Interne Links zeigen auf die jeweilige Locale (nicht auf `/...` deutsch)
- [ ] Importpfade sind korrekt und Build schlägt nicht fehl
- [ ] `npm run build` und `npm test` laufen grün

**Schweregrad:** high
**Typ:** i18n/bug
