# Issue: Splash-Screen / Boot-Fehler besser unterscheidbar

**Problem:** Startbildschirm und Fehler während des Boots unterscheiden sich nicht klar. Benutzer können nicht erkennen, ob der App-Start normal verläuft oder ein Fehler aufgetreten ist, was die Fehlerbeerschwerleist.

**Vorschlag:**
- Unterscheidbare Visuelle Hinweise für Startphasen
- Erfolgreiches Start-Screen vs. Fehler-Screen mit unterschiedlichen Designs
- Fehler-Screen sollte Fehlermeldung und Fehlercode anzeigen
- Optionale "Probleme melden"-Schaltfläche auf Fehler-Screen

**Akzeptanzkriterien:**
- [ ] Erfolgreicher Start zeigt normales Splash-Screen
- [ ] Fehler beim Start zeigt unterschiedliches Error-Screen mit Meldung
- [ ] Fehler-Screen enthält Behebbare Hinweise oder "Wieder versuchen"-Button
- [ ] Visuelle Unterscheidung ist auf ersten Blick erkennbar

**Schweregrad:** low
**typ:** bug