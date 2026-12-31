# Issue: Desktop-App: Fenstereinstellungen persistieren

**Problem:** Fenstereinstellungen (Größe, Position, Maximierungsstatus) der Desktop-App werden nach Neustart nicht gespeichert. Die App startet jeweils mit Standard-Größe/Position, was den Workflow beeinträchtigt.

**Vorschlag:**
- Implementierung von Fenster-Persistenz using `electron-store` oder lokale `Preferences`
- Speichern von Fenster-Geometrie bei `will-resign`, `close`, und bei Größenänderungen
- Wiederherstellen der letzten Fensterposition/größe bei App-Start
- Berücksichtigung mehrerer Monitore und Bildschirm-Auflösungen

**Akzeptanzkriterien:**
- [ ] Fenstergröße und -position nach Neustart wiederhergestellt
- [ ] Einstellungen bei manueller Größenänderung gespeichert
- [ ] Funktioniert bei mehreren Monitor-Konfigurationen
- [ ] Einstellungen können zurückgesetzt werden

**Schweregrad:** medium
**typ:** usability