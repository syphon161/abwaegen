# Issue: Nur Systemfonts – Exporte unterscheiden sich je Betriebssystem, keine eigenen Schriften

**Problem:** Export-Funktionen verwenden systemabhängige Schriften. Auf unterschiedlichen Betriebssystemen (Windows, macOS, Linux) sehen Exporte unterschiedlich aus, da nicht alle Systemschriften verfügbar sind oder unterschiedlich gerendert werden.

**Vorschlag:**
- Eigene Schrift-Feinpackung oder -Einbettung in Exporte implementieren
- Subset-Font-Erzeugung für Exporte (nur benötigte Glyphen)
- Font-Virtualisierung oder Fallback-Mechanismus
- Konsistente Schrift-Rendering-Unabhängigkeit vom OS

**Akzeptanzkriterien:**
- [ ] Exporte sehen auf allen OS gleich aus
- [ ] Subset-Schriften werden in Exporte eingebettet
- [ ] Fallback-Schriften definiert bei Fehlen
- [ ] Schrift-Lizenzierung ist für Exporte geklärt

**Schweregrad:** medium
**typ:** feature