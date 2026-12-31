# Issue: Drill-down-Auswahl ohne Pfad-Breadcrumb

**Problem:** Bei der Drill-down-Auswahl (Klicken auf Unter-Elemente innerhalb eines Nodes) fehlt eine visuelle Orientierung mittels Pfad-Breadcrumb. Benutzer verlieren schnell den Kontext, wo sie sich im hierarchischen Strukturbereich befinden.

**Vorschlag:**
- Breadcrumb-Navigation bei Drill-down-Sequenzen implementieren
- Anzeige des Pfades: "Root → Parent → Current"
- Klickbare Breadcrumb-Elemente zum Zurück-Navigieren
- Optional: Pfad-Anzeige in Statusleiste oder Tooltip

**Akzeptanzkriterien:**
- [ ] Breadcrumb wird bei Drill-down-Sequenz angezeigt
- [ ] Pfad ist klickbar zum schnellen Zurück-Navigieren
- [ ] Anzeige zeigt aktuelle Hierarchie-Ebene
- [ ] Breadcrumb kann ein-/ausgeschaltet werden

**Schweregrad:** low
**typ:** usability