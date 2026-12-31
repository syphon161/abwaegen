# Issue: Keine Constraints/Pinning – Kinder verhalten sich bei Frame-Größenänderung nicht responsiv

**Problem:** Im Layout fehlen Constraints oder Pinning-Funktionen. Kinder-Elemente innerhalb eines Frames verhalten sich nicht responsiv bei Größenänderung des Eltern-Frames, was flexible Layouts verhindert.

**Vorschlag:**
- Constraints/Adding-Pinning-Funktionalität implementieren
- Seiten eines Elements an Frame-Rand pinning
- Responsives Verhalten bei Frame-Resize definierbar (Width-only, Height-only, Both)
- Visuelle Anzeige der Constraints am Element

**Akzeptanzkriterien:**
- [ ] Element kann an Frame-Rand gepinned werden
- [ ] Responsive Verhalten ist konfigurierbar
- [ ] Visualisierung der Constraints sichtbar
- [ ] Mischung aus pinning und Auto-Layout funktioniert

**Schweregrad:** medium
**typ:** layout