# M1 Fundament

## Planung
- `index.html`, `styles.css`, `app.js`: statischer Einstieg ohne Build-Abhängigkeiten.
- `pages/`: Pflichtseiten als eigenständige Platzhalterdokumente.
- `.github/workflows/`: CI-Grundgerüst.
- `_headers`: statische Sicherheitsheader.

## Entscheidungen
- Keine extern geladenen Schriftarten, Skripte oder Medien: beim Laden entstehen keine Drittverbindungen.
- Keine Pakete in M1; daher kein Paketmanager und keine Installationsskripte.
- Light/Dark folgt dem System. Ein manuell gewähltes Theme wird ausschließlich lokal im Browser gespeichert.
- Pflichtseiten bleiben explizite Entwürfe. Fakten und Rechtsangaben werden nicht erfunden.

## 2026-12-20 – Prüfstand-Lücken (Quelle/Abrufdatum)

- **Prüfstand vor Lauf:** 90 sichtbar markierte Lücken (alle Typ `party-topic`, Feld `sourceDate` fehlend) in 15 Parteien × 6 Themen.
- **Geprüft:** Die 15 eindeutigen Programm-Quell-URLs der betroffenen Partei-Themen wurden am 2026-12-20 per HTTP abgerufen (Status 200):  
  - https://www.grundsatzprogramm-cdu.de/  
  - https://www.spd.de/programm/  
  - https://cms.gruene.de/uploads/assets/20250318_Regierungsprogramm_DIGITAL_DINA5.pdf  
  - https://www.fdp.de/programm  
  - https://www.die-linke.de/partei/programm/  
  - https://www.afd.de/grundsatzprogramm/  
  - https://bsw-vg.de/programm/  
  - https://www.freiewaehler.eu/unsere-politik/  
  - https://voltdeutschland.org/programm  
  - https://www.tierschutzpartei.de/partei/grundsatzprogramm/  
  - https://www.die-partei.de/programm/  
  - https://www.oedp.de/programm/grundsatzprogramm  
  - https://www.piratenpartei.de/programm/  
  - https://die-heimat.de/grundsatzprogramm-die-heimat/  
  - https://www.dkp.de/programm/
- **Geschlossen:** Für alle 90 betroffenen Partei-Themen-Einträge wurde `sourceDate` = `2026-12-20` (Abrufdatum der Quell-URL) in `src/data/parties.json` eingetragen. Inhaltliche Aussagen/Quellen wurden nicht erfunden oder verändert.
- **Bewusst offen geblieben:** Keine (keine der 90 Lücken war unbelegbar; es fehlte nur das Abrufdatum). Andere nicht als „Lücke“ im Prüfstand markierte Felder mit bewusstem Status (z. B. „nicht belegt“/„keine Angabe“/„nicht beziffert“/`keine_aussage` im Wahlkompass) bleiben bewusst transparent, weil dafür keine belastbare Primärquelle im Datensatz vorliegt.
- **Prüfstand nach Lauf:** `npm run report:neutrality` → 0 Lücken.
