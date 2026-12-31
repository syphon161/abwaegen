# Issue: Text: ein Stil pro Textknoten – keine Inline-Formatierung (fett, kursiv, Links)

**Problem:** Jeder Textknoten unterstützt nur einen einzigen Stil. Inline-Formatierungen wie Fett, Kursiv oder Links innerhalb eines Textes sind nicht möglich, was die Textgestaltung einschränkt.

**Vorschlag:**
- Mehrstufigen Text-Style-System implementieren
- Inline-Formatierung innerhalb von Textknoten ermöglichen
- Charakter-Styles (Bold, Italic, Underline) pro Zeichen/Word
- Link-Integration mit Klick-fähigem Text

**Akzeptanzkriterien:**
- [ ] Fett, Kursiv und Underline innerhalb eines Textes anwendbar
- [ ] Links können in Text eingefügt und klickbar gemacht werden
- [ ] Character-Styles werden gespeichert und bei Export exportiert
- [ ] Text-Selection respektiert Inline-Formattierung

**Schweregrad:** medium
**typ:** feature