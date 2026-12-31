# Issue: Asset-Speicher wächst unbegrenzt: gelöschte Bilder werden nie aufgeräumt

**Problem:** Der Asset-Speicher wächst unbegrenzt, da gelöschte Bilder nie wirklich aus dem System entfernt werden. Dies führt zu immer größer werdenden Projektdateien und Performance-Abnahmen über Zeit.

**Vorschlag:**
- Referenz-Zählung oder Garbage Collection für Assets implementieren
- Gelöschte Bilder aus Asset-Cache entfernen bei Löschung
- Automatische Bereinigung bei Projekt-Speicherung
- Manuelles "Cache leeren"-Menü-Item

**Akzeptanzkriterien:**
- [ ] Gelöschte Bilder werden aus Cache entfernt
- [ ] Projektdatei wächst nicht unkontrolliert an
- [ ] "Cache leeren" funktioniert und befreit Speicher
- [ ] Leistung bleibt bei langzeitiger Nutzung stabil

**Schweregrad:** medium
**typ:** maintenance