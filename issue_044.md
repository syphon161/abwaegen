# Issue: Projekt-Historie: Undo/Redo endet beim Neustart, keine Snapshots

**Problem:** Die Undo/Redo-Historie wird beim Neustart der Anwendung zurückgesetzt. Es werden keine Snapshots gespeichert, so dass vorherige Zustände nach einem Neustart nicht wiederhergestellt werden können.

**Vorschlag:**
- Historie in persistenter Speicherung (localStorage, IndexedDB oder Datei) speichern
- Snapshots bei jedem Undo/Redo-Schritt speichern
- Wiederherstellung der Historie bei App-Start aus letzter Sitzung
- Configurable Historie-Beibehaltungsfrist

**Akzeptanzkriterien:**
- [ ] Historie über Neustart hinweg gespeichert wird
- [ ] Letzte 20 Operationen sind nach Neustart verfügbar
- [ ] Snapshots werden pro Operation automatisch erstellt
- [ ] Manuelles "Historie löschen" im Menü verfügbar

**Schweregrad:** medium
**typ:** usability