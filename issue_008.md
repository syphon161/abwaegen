# Issue: Export‑Vorschau vor dem Export (Live‑Render‑Vorschau)

**Problem:** Beim Export von SVG, PNG oder anderen Formaten gibt es keine Live-Vorschau des Exports vor dem eigentlichen Export. Benutzer müssen den Export starten und dann prüfen, was zu Verschwendung von Ressourcen führt, wenn das Ergebnis nicht erwartungsgemäß ist.

**Vorschlag:**
- integrierte Live-Vorschau im Export-Dialog
- Echtzeit-Rendering des Exports während der Einstellungsänderung
- Zoom- und Pan-Funktionen in der Vorschau
- Möglichkeit, Einstellungen vor dem Export anzupassen

**Akzeptanzkriterien:**
- [ ] Export-Dialog zeigt Live-Vorschau des Exports
- [ ] Änderungen an Export-Einstellungen (Format, Qualität) werden sofort in der Vorschau aktualisiert
- [ ] Vorschau unterstützt Zoomen und Panning
- [ ] "Export"-Button ist nur aktiv wenn Vorschau akzeptabel ist (optional)

**Schweregrad:** low
**typ:** feature