# Issue: desktop:bundle wird in keinem PR getestet

**Problem:** Die Desktop-App (Electron-Bundle) wird kontinuierlich in keinem Pull Request getestet. Integriertes Testen von Desktop-spezifischen Funktionen findet nicht statt, was zu unentdeckten Plattform-spezifischen Bugs führt.

**Vorschlag:**
- GitHub Actions Workflow hinzufügen, der Electron-Bundle für jede PR baut
- Tests auf Desktop-Plattformen (Windows, macOS, Linux) ausführen
- Smoke-Tests für kritische Desktop-Funktionen
- Artifact des Bundles bei Build-Fehler als Download bereitstellen

**Akzeptanzkriterien:**
- [ ] Workflow läuft bei jedem Pull Request
- [ ] Electron-Bundle wird gebaut und getestet
- [ ] Desktop-spezifische Funktionen werden geprüft
- [ ] Build-Artifacts stehen bei Fehlern zum Download bereit

**Schweregrad:** medium
**typ:** ci