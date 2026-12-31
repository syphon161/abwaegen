# Issue: `scripts/check-map.mjs` schlägt lokal fehl (Default-Modus/Panel)

**Problem:** Beim lokalen Ausführen von `node scripts/check-map.mjs` schlägt der Check fehl.

**Beobachteter Output (lokal, 2026-12-24):**
- `FAIL default mode is next`
- danach viele `OK`-Zeilen für gerenderte Bundesländer/Interaktion
- `OK  baden-wuerttemberg marked active on click`
- `OK  baden-wuerttemberg panel title not empty`
- `FAIL baden-wuerttemberg panel open`
- `OK  baden-wuerttemberg panel body visible`
- anschließend Timeout: `page.textContent: Timeout 30000ms exceeded` beim Warten auf `#mp-next-meta` (in `scripts/check-map.mjs`)

**Reproduktion:**
1. Im Projektroot ausführen: `node scripts/check-map.mjs`
2. Ergebnis: Exit-Code 1 mit den oben genannten FAIL/Timeout-Meldungen

**Mögliche Ursachen (zu prüfen):**
- Erwarteter Default-Modus in `check-map.mjs` stimmt nicht mehr mit der aktuellen UI überein.
- Panel-Öffnungszustand/Selektor (`#mp-next-meta` bzw. Panel-Open-Logik) hat sich geändert, Test wurde nicht angepasst.
- Oder tatsächliche Regression im Karten-UI.

**Vorschlag:**
- Erwartetes Verhalten der Deutschlandkarte (Default-Modus, Panel-Öffnen nach Klick) gegen aktuelle Produktanforderung prüfen.
- Entweder `scripts/check-map.mjs` an das beabsichtigte Verhalten anpassen oder die Kartenkomponente reparieren, falls Regression.
- Danach `node scripts/check-map.mjs` in CI/n lokal stabil grün bekommen.

**Akzeptanzkriterien:**
- [ ] `node scripts/check-map.mjs` läuft lokal ohne FAIL/Timeout durch.
- [ ] Default-Modus der Karte ist im Test korrekt geprüft.
- [ ] Panel-Open-Verhalten nach Klick ist stabil geprüft (kein Timeout auf `#mp-next-meta`).

**Schweregrad:** medium
**Typ:** testing/bug