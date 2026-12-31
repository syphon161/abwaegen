# Issue: Keine Clip-Masken (Maske als unterstes Kind, wie in Figma)

**Problem:** Clip-Masken (Masken) als unterstes Kind eines Objekts, wie sie Figma und andere Design-Tools kennen, fehlen. Benutzer können Inhalte nicht durch Formen maskieren/clipping.

**Vorschlag:**
- Clip-Masken-Funktion implementieren
- Maske kann jedes Objekt (Form, Pfad, Text) sein
- Maske muss unter dem zu maskierenden Objekt liegen
- Ein-/Ausschalten der Maske
- Maske kann unabhängig transformiert werden

**Akzeptanzkriterien:**
- [ ] Clip-Maske über Kontextmenü oder Layer-Panel aktivierbar
- [ ] Maske wirkt als Clip (Inhalte außerhalb der Maske werden ausgeblendet)
- [ ] Maske kann transformiert werden ohne Wirkung auf Inhalte
- [ ] Ein- / Ausschaltbarer Maske-Modus

**Schweregrad:** medium
**typ:** feature