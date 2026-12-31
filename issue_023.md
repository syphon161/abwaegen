# Issue: listProjects parst bei jedem Aufruf alle Projektdateien komplett – skaliert schlecht

**Problem:** Die Funktion `listProjects` lädt bei jedem Aufruf alle Projektdateien vollständig. Bei wachsendem Projektverzeichnis skaliert dies schlecht und verursacht unnötige Latenz und Ressourcen-Verbrauch.

**Vorschlag:**
- Caching-Mechanismus für `listProjects` implementieren
- Änderungen an Projektdateien erkennen (File Watcher oder Timestamp-Vergleich)
- Paginierung oder Teil-Load von Projektmetadaten
- Indizierung von Projektmetadaten für schnellere Suche

**Akzeptanzkriterien:**
- [ ] Caching reduziert Anzahl vollen Lade pro Sekunde
- [ ] Änderungsnachweis funktioniert bei Datei-Änderungen
- [ ] Performant bei 50+ Projekten
- [ ] Optional: Paginierung für sehr große Projektverzeichnisse

**Schweregrad:** medium
**typ:** performance