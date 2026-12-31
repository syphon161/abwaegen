# Issue: Touch- und Stiftunterstützung fehlen (nur Maus-Events)

**Problem:** Die Canvas-Interaktion ist nur auf Maus-Events ausgelegt. Touch- und Stift-Unterstützung fehlt komplett, was die Nutzung auf Tablets und Touch-Screen-Geräten verhindert.

**Vorschlag:**
- Touch-Event-Handling implementieren (touchstart, touchmove, touchend)
- Stift-Unterstützung (pressure, tilt, barrel-rotation)
- Touch-Gesten für Zoom (Pinch-to-zoom), Pan, Selection
- Optimierte Handhabung für Touch-freundliche UI-Elemente

**Akzeptanzkriterien:**
- [ ] Touch-Events werden erkannt und verarbeitet
- [ ] Stift-Eingabe (Pressure, Tilt) funktioniert
- [ ] Pinch-to-Zoom und Pan per Touch
- [ ] Touch-freundliche Auswahl und Bearbeitung

**Schweregrad:** medium
**typ:** usability