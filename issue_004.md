# Issue: Export-Metadaten im SVG

**Problem:** Exportierte SVG-Dateien enthalten keine oder nur teilweise Metadaten (Autor, Erstellungsdatum, Beschreibung). Dies erschwert die Organisation und Identifikation von SVG-Ressourcen, insbesondere bei größeren Sammlungen.

**Vorschlag:**
- Metadaten-Felder in den Export-Prozess integrieren
- Unterstützung für Autoren-Name, Erstellungsdatum, Beschreibung und benutzerdefinierte Tags
- Optionale Metadaten-Überschreibung bei jedem Export
- Speicherung im SVG-head Bereich gemäß XML-Standard

**Akzeptanzkriterien:**
- [ ] SVG-Export enthält Autor- und Datum-Metadaten standardmäßig
- [ ] Benutzerdefinierte Metadaten können beim Export hinzugefügt werden
- [ ] Metadaten sind im resultierenden SVG-Datei lesbar
- [ ] Kompatibel mit gängigen SVG-Editoren und -Tools

**Schweregrad:** low
**typ:** feature