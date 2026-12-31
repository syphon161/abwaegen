# Issue: Kontextmenü: Als SVG kopieren fehlt

**Problem:** Es fehlt die Option, ausgewählte Nodes oder den gesamten Canvas als SVG in die Zwischenablage zu kopieren. Benutzer können Vektordaten nicht einfach in andere Anwendungen übertragen.

**Vorschlag:**
- "Als SVG kopieren"-Option im Kontextmenü hinzufügen
- SVG-Code wird in UTF-8 formatiert in Zwischenspeicher abgelegt
- Optionale Einbettung von Metadaten und Raster-Optionen
- Sofortiges Einfügen in Vektor-Editoren (Figma, Illustrator, Inkscape)

**Akzeptanzkriterien:**
- [ ] "Als SVG kopieren" im Kontextmenü verfügbar
- [ ] SVG-Code ist valide und brauchbar
- [ ] Kompatibel mit gängigen Vektor-Editoren
- [ ] Alternative Formate (PNG) ebenfalls verfügbar

**Schweregrad:** low
**typ:** feature