# Issue: Windows-SmartScreen-Warnung: keine Code-Signing-Pipeline

**Problem:** Die Desktop-App für Windows löst SmartScreen-Warnungen aus, da keine Code-Signing-Pipeline eingerichtet ist. Benutzer müssen bei jedem Start "Mehr Informationen" → "Trotzdem ausführen" bestätigen, was die Akzeptanz der App beeinträchtigt.

**Vorschlag:**
- Code-Signing-Zertifikat beschaffen und in CI einbinden
- GitHub Actions Workflow für Code Signing einrichten
- Signierte Binaries bei jedem Release hochladen
- SmartScreen soll die signierte App als vertrauenswürdig erkennen

**Akzeptanzkriterien:**
- [ ] Code-Signing-Zertifikat ist in CI konfiguriert
- [ ] Release-Binaries sind signiert (SHA-256 Prüfsumme)
- [ ] SmartScreen erkennt App als vertrauenswürdig (nach kurzer Wartezeit)
- [ ] Keine Warnung bei erstmaligem Start mehr (oder nur minimal)

**Schweregrad:** medium
**typ:** security