# Issue: Desktop-App: keine Auto-Updates (electron-updater)

**Problem:** Die Desktop-App nutzt electron-updater für Auto-Updates, aber es gibt keine konfigurierte Update-Pipeline. Benutzer müssen manuell nach Updates suchen und installieren, was die Sicherheit und Aktualität beeinträchtigt.

**Vorschlag:**
- Auto-Update-Konfiguration für electron-updater einrichten
- Update-Server (GitHub Releases oder eigener Server) konfigurieren
- Release-Pipeline integrieren, die neue Versionen hochlädt
- User-Erfahrung: Update-Hinweis im App-Menü oder bei Start

**Akzeptanzkriterien:**
- [ ] electron-updater ist konfiguriert und funktionsfähig
- [ ] Neue Releases werden automatisch erkannt
- [ ] Update kann im Hintergrund oder manuell installiert werden
- [ ] Fallback bei fehlgeschlagenem Update

**Schweregrad:** medium
**typ:** maintenance