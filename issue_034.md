# Issue: Undo-Historie: 50 volle Dokument-Snapshots im Speicher, kein sichtbares Verlaufs-Panel

**Problem:** Die Undo-Historie speichert 50 volle Dokument-Snapshots im Speicher, was bei großen Dokumenten viel Arbeitsspeicher verbraucht. Es gibt kein sichtbares Verlaufs-Panel, um die Historie zu verwalten oder bestimmte Zustände wiederherzustellen.

**Vorschlag:**
- Optimierte Speicherverwaltung für Undo-Historie (Deltas statt voller Snapshot)
- Optional sichtbare Historie-Leiste zur Zustands-Wiederherstellung
- Begrenztes History-Length (konfigurierbar, z.B. max. 20 Einträge)
- Zugriff auf frühere Zustände über Suche oder Timeline

**Akzeptanzkriterien:**
- [ ] Speicherverbrauch skaliert besser mit Anzahl der Nodes
- [ ] History-Length ist konfigurierbar
- [ ] Optional: Historie-Panel zeigt Zustands-Vorschau
- [ ] Sprung zu bestimmten Historie-Einträgen möglich

**Schweregrad:** medium
**typ:** usability