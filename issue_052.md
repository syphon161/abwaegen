# Issue: Datenwarnungen bei landtagswahlen.json

**Problem:** Die Validierung von `landtagswahlen.json` zeigt 7 Warnungen über unbekannte Parteien in bestimmten Bundesländern:
- landtag-brandenburg: Partei "BVB/FREIE WÄHLER" nicht in parties.json
- landtag-niedersachsen: Partei "dieBasis" nicht in parties.json
- landtag-saarland: Partei "dieBasis" nicht in parties.json
- landtag-sachsen: Partei "FREIE SACHSEN" nicht in parties.json
- landtag-sachsen: Partei "TIERSCHUTZ hier!" nicht in parties.json
- landtag-schleswig-holstein: Partei "dieBasis" nicht in parties.json
- landtag-thüringen: Partei "TIERSCHUTZ hier!" nicht in parties.json

**Vorschlag:**
- Unbekannte Parteien in `parties.json` hinzufügen oder
- Warnungen als "geprüft und akzeptiert" markieren wenn die Partei legitim ist
- Prüfen, ob diese Parteien in future Wahl-Daten erwartet werden

**Akzeptanzkriterien:**
- [ ] Alle im landtagswahlen.json genannten Parteien sind entweder in parties.json gelistet oder explizit als "nicht in Datenbank" markiert
- [ ] Keine WARNINGs bei `npm run validate-data` im Zusammenhang mit unbekannten Parteien
- [ ] Doku über den Umgang mit neuen/raren Parteien im Wahl-Daten-Prozess

**Schweregrad:** low
**Typ:** data
