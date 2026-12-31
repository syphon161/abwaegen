# Issue: MultiInspector: nur Bounds editierbar – gemeinsame Eigenschaften (Fill, Stroke, Opacity) fehlen

**Problem:** Der MultiInspector erlaubt nur die Bearbeitung von Bounds (Bounds), gemeinsame Eigenschaften wie Fill, Stroke und Opacity fehlen jedoch. Bei gleichzeitiger Auswahl mehrerer Nodes können gemeinsame visuelle Eigenschaften nicht gleichzeitig geändert werden.

**Vorschlag:**
- MultiInspector um gemeinsame Eigenschaften erweitern
- Simultanes Editieren von Fill, Stroke, Opacity bei Mehrfach-Auswahl
- Vorschau der gemeinsamen Änderungen vor Anwendung
- Eigenschafts-Synchronisation deaktivierbar bei Konflikten

**Akzeptanzkriterien:**
- [ ] Fill kann bei Mehrfach-Auswahl gleichzeitig bearbeitet werden
- [ ] Stroke-Eigenschaften werden synchronisiert
- [ ] Opacity-Regler wirkt auf alle ausgewählten Nodes
- [ ] Konflikte werden deut angezeigt

**Schweregrad:** medium
**typ:** feature