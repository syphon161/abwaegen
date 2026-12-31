# Issue: Kein PDF-Export – nur SVG, PNG und JSON verfügbar

**Problem:** Der Export-Funktionsumfang bietet SVG, PNG, JPG, WEBP und ICO, aber kein PDF-Format. Für viele Use Cases (Proofs, Präsentationen, Print-Vorlagen) ist PDF das erwartete und benötigte Format.

**Vorschlag:**
- PDF-Export in den Export-Präsentationen hinzufügen
- Rasterisierung via `resvg` oder `unpdf` für PDF-Output
- Seitengrößen-Auswahl (A4, A3, US Letter, Custom)
- Layer-Visibility und Export-Optionen (sichtbare Ebenen, alle Ebenen)
- Vektorfreundlicher Export (Text als Text, nicht als Bitmap sofern möglich)

**Akzeptanzkriterien:**
- [ ] PDF-Export ist im Menü verfügbar
- [ ] Format-Auswahl (A4, Letter, Custom) funktioniert
- [ ] Ebenen-Sichtbarkeit wird respektiert
- [ ] Text-Export als vektorisierter Text (sofern möglich)
- [ ] MCP-Tool `export_frame` unterstützt PDF-Format

**Schweregrad:** medium
**typ:** feature