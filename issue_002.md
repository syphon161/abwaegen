# Issue: CI: Visual-Regression-Test-Schritt fuer SVG-Renderer hinzufuegen

**Problem:** Es fehlt ein Visual-Regression-Test-Schritt für den SVG-Renderer im CI. Änderungen am SVG-Renderer werden nicht automatisch auf visuelle Inkorrektheiten überprüft, was zu Regressionen führen kann, die erst spät entdeckt werden.

**Vorschlag:**
- Neuen GitHub Actions Workflow `.github/workflows/svg-regression-test.yml` hinzufügen
- Vergleicht aktuelle SVG-Renderer-Ausgaben mit Referenz-Snapshots
- Nutzt `pixelmatch` oder ähnliche Bibliothek für Pixel-Diff
- Schw soglichkeitsschwelle konfigurierbar (Standard: 0.1%)
- Scheitert bei unerwarteten Änderungen und veröffentlicht Diff als Artifact

**Akzeptanzkriterien:**
- [ ] Workflow läuft bei jedem Push auf `main` und Pull Requests
- [ ] Snapshot-Comparision besteht bei keinem Code-Change
- [ ] Ändert sich der SVG-Output, wird der Diff als Kommentar veröffentlicht
- [ ] Konfigurierbare Schw sogkeitsgrenze (Standard 0.1%)

**Schweregrad:** low
**typ:** testing