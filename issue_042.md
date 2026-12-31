# Issue: Keine E2E-Tests für Kernflüsse (Playwright o. ä.)

**Problem:** Es fehlen End-to-End-Tests für die Kernflüsse der Anwendung. Nur Unit-Tests existieren, aber nicht die echten User-Journeys durch die Anwendung.

**Vorschlag:**
- E2E-Tests mit Playwright oder ähnlicher Bibliothek implementieren
- Kernflüsse (Onboarding, Export, Collaboration) testen
- Tests in CI-Pipeline integrieren
- Baseline-Tests für visuelle Regressionen

**Akzeptanzkriterien:**
- [ ] Playwright-Tests sind vorhanden für Kernflüsse
- [ ] Tests sind in CI integriert und laufen
- [ ] Mindestens 3 kritische User-Journeys abgedeckt
- [ ] Tests bestehen bei sauberem Code-Change

**Schweregrad:** medium
**typ:** testing