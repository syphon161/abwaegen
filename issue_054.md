# Issue: Party color definitions for new/rare parties in landtagswahlen data

**Problem:** Die Validierung von `landtagswahlen.json` zeigt Warnungen, wenn Parteien in den Landtagswahl-Daten auftauchen, die nicht in `parties.json` gelistet sind. Aktuell sind das u.a.:
- `BVB/FREIE WÄHLER`
- `dieBasis`
- `FREIE SACHSEN`
- `TIERSCHUTZ hier!`

Wenn diese Parteien in Wahl-Ergebnissen auftauchen, fällt die Farbe auf das neutrale Grau (`#6B7280`) zurück, was die Unterscheidbarkeit auf Karten und Balken beeinträchtigt.

**Vorschlag:**
- Häufig auftretende Parteien in `parties.json` ergänzen, die häufig in Landtagswahlen vorkommen
- Oder: Die `partyColor()`-Fallback-Logik so anpassen, dass sie basierend auf dem Partynamen eine ableitbare Farbe zuweist (konsistentes Hashing), anstatt immer Grau zu verwenden
- Doku erweitern, wie mit unbekannten Parteien im Kontext von Wahl-Daten umzugehen ist

**Akzeptanzkriterien:**
- [ ] Häufige Parteien aus landtagswahlen.json sind in parties.json gelistet oder haben eine definierte Farbe
- [ ] Unbekannte Parteien erhalten bei Anzeige nicht mehr automatisch grau, sondern eine konsistente ableitbare Farbe
- [ ] Die visuelle Unterscheidbarkeit auf Karten und Balken wird gewahrt

**Schweregrad:** low
**Typ:** data