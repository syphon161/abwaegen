# Issue: Source URL validation warnings for argument themes

**Problem:** The data validation script reports 11 warnings about source URLs in `argument-themen.json` that cannot be fully verified. These include sources that are start pages, have TLS certificate issues, or return HTTP errors (400, 401, 429). While most of these are known and documented, they represent potential data quality issues where the source content cannot be automatically verified.

**Affected source warnings:**
- `bmas.de` - Regelsätze des Bürgergelds: Jahresangabe(n) 2024 nicht in Quelle entfernt
- `dip.de` - Erhöhung des Renteneintrittsalters: Quelle ist eine Startseite; Zahl(en) 2060 dort nicht prüfbar
- `paritaetischer.org` - Mindestlohn: Quelle nicht prüfbar (TLS-Zertifikatsfehler)
- `bmf.de` - Schuldenbremse: Quelle ist eine Startseite; Zahlen 2009/2021 dort nicht prüfbar
- `kfw.de` - Alternative Finanzierungsmodelle: Quelle ist eine Startseite; Zahlen 2021 dort nicht prüfbar
- `umweltbundesamt.de` - Verbrenner-Aus: Zahlen 2035, 2030 dort nicht prüfbar
- `bmwk.de` - Ausbau erneuerbarer Energien: Jahresangabe(n) 2030 dort nicht prüfbar
- `bundeswehr.de` - Modernisierung der Ausrüstung: Jahresangabe(n) 2030 nicht in Quelle
- `bmi.bund.de` - Cannabis: Quelle nicht prüfbar (400)
- `paritaetischer.org` - CO2-Preis: Quelle nicht prüfbar (TLS-Zertifikatsfehler)
- `ifw-kiel.de` - Verteidigungsausgaben: Zahlen 1,4, 2024 dort nicht prüfbar

**Impact:** These warnings indicate that the automated source verification cannot confirm the accuracy of numerical references in the argument themes. While many of these are known limitations (start pages, TLS issues, rate limiting), they should be documented and potentially manually reviewed.

**Suggested improvements:**
1. Track known unverifiable sources in `source-profiles.json` or `source-check-report.json`
2. Add notes for sources with known issues (TLS errors, 404/401/403 responses)
3. Implement a suppress/ignore mechanism for known-inaccessible sources
4. Document which source issues are considered "acceptable" vs needing follow-up

**Acceptance criteria:**
- [ ] All source validation warnings are documented
- [ ] Known problematic sources have notes/explanations
- [ ] No new warnings introduced when adding new argument themes
- [ ] Source verification process is transparent about its limitations