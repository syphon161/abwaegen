# Issue: Undo‑Historie: per Operation beschränkt, nicht pro Node (Performance)

**Problem:** Die Undo-Historie speichert pro Operation das gesamte Dokument-Snapshot, was bei vielen Nodes zu übermäßigem Speicherverbrauch führt. Jede Undo-Operation verbraucht signifikanten Speicher, was auf Systemen mitlimitierten Ressourcen zu Performance-Problemen führen kann.

**Vorschlag:**
- Undo-Historie pro Node oder pro Gruppe von Nodes implementieren
- Differential-Speicherung (Delta) anstelle voller Snapshot-Speicherung
- Begrenztes Historie-Length pro Node (z.B. 20 Operationen pro Node)
- Kombination von lokalen Node-Undo und globalen Dokument-Undo

**Akzeptanzkriterien:**
- [ ] Undo-Speicherverbrauch skaliert nicht linear mit Anzahl der Nodes
- [ ] Undo/Redo funktioniert pro Node separat
- [ ] Gesamt-Historie ist auf vernünftige Größe begrenzt
- [ ] Leistung bleibt bei 50+ Nodes stabil

**Schweregrad:** medium
**typ:** performance