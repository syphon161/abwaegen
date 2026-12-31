# Issue: CI: Dependency-Audit-Schritt nach jedem Release hinzufügen

**Problem:** Im Repository existiert derzeit kein automatischer Dependency-Audit-Schritt im CI/CD-Pipeline. Sicherheitslücken in Abhängigkeiten werden erst manuell erkannt, was das Risiko von Sicherheitsproblemen in produktiven Umgebungen erhöht.

**Vorschlag:**
- Neuen GitHub Actions Workflow `.github/workflows/dependency-audit.yml` hinzufügen
- Dieser läuft bei jedem Push und Pull Request
- Führt `npm audit --production` oder `npm audit` aus
- Scheitert bei kritischen Sicherheitslücken (high/critical severity)
- Erstellt einen SARIF-Report für Gitcode Scanning

**Akzeptanzkriterien:**
- [ ] Workflow existiert und wird ausgelöst
- [ ] `npm audit` läuft ohne Fehler bei aktuellen Dependencies
- [ ] Critical-High Sicherheitslücken werden erkannt
- [ ] SARIF-Report steht im GitHub Security Tab bereit

**Schweregrad:** medium
**Typ:** security