<div align="center">

# ⚖ POLITIX

### Politik verstehen. Selbst entscheiden.

**Neutral · Belegt · Prüfbar**

Eine kostenlose, quelloffene Informations-App für politische Themen und Wahlen in Deutschland.

[Projekt ansehen](https://github.com/syphon161/politix) · [Mitwirken](#mitwirken) · [Prinzipien](#unsere-prinzipien)

</div>

---

> **Unser Grundsatz:** Perfekte Neutralität gibt es nicht. Deshalb machen wir unsere Methode prüfbar.

Politix soll politische Informationen verständlich und nachvollziehbar aufbereiten – ohne Wahlempfehlungen, Werbung oder Tracking. Aussagen sollen auf Quellen zurückführbar sein. Parteien und Positionen sollen nach denselben Regeln dargestellt werden.

## Was entsteht

| Bereich | Ziel |
| --- | --- |
| **Daily Brief** | Ein täglicher Überblick mit nachvollziehbaren Quellen und klarer Trennung von Meldung und Meinung. |
| **Wahlen** | Wahltermine und Ergebnisse aus amtlichen Quellen. |
| **Parteien-Atlas** | Programme nach einem gemeinsamen Themenraster erschließen. |
| **Argumente** | Pro und Contra mit gleich viel Raum, Belegen und Angaben zur Finanzierung. |
| **Wahlkompass** | Positionen anhand belegter Thesen vergleichen; keine Wahlempfehlung. |
| **Politik-Check** | Eigene politische Schwerpunkte entlang mehrerer Themenachsen reflektieren. |

## Unsere Prinzipien

- **Gleiche Regeln für alle:** einheitliche Themen und Formate für Parteien.
- **Quellen sichtbar machen:** Belege, Datum und Prüfstatus sollen direkt bei den Inhalten stehen.
- **Keine Wahlempfehlungen:** Politix ordnet Informationen, die Entscheidung bleibt bei dir.
- **Datensparsam:** keine Konten, kein Tracking, keine Werbung und keine Cookies.
- **KI transparent einsetzen:** KI-generierte Entwürfe werden gekennzeichnet und brauchen Quellen.
- **Korrekturen ermöglichen:** Methode und Änderungen sollen öffentlich nachvollziehbar sein.

## Projektstatus

**Frühe Entwicklung · M1-Grundlage**

Die Startseite, das Design-Grundgerüst, der Theme-Umschalter, Pflichtseiten als Platzhalter, Sicherheitsheader und ein CI-Skelett sind angelegt. Politische Inhalte, geprüfte Programmdaten, der Neutralitäts-Report und die Automatisierung sind noch nicht umgesetzt. Platzhalter sind keine redaktionellen Aussagen.

## Lokal ansehen

Es werden keine Pakete benötigt. Im Projektordner genügt ein statischer HTTP-Server, zum Beispiel:

```bash
python -m http.server 8000
```

Öffne anschließend <http://localhost:8000>. Alternativ kann `index.html` direkt im Browser geöffnet werden; relative Navigation funktioniert über den lokalen Server zuverlässiger.

## Mitwirken

Fehler, Verbesserungsvorschläge und Hinweise auf mögliche Schieflagen sind willkommen. Bitte belege inhaltliche Hinweise möglichst mit einer Primärquelle und nenne Datum sowie betroffene Seite oder Aussage.

Vor einer öffentlichen Nutzung müssen Inhalte, Quellen, Barrierefreiheit und rechtliche Pflichtangaben sorgfältig geprüft werden. Der aktuelle Stand ist ein Entwicklungsprototyp.

## Technik

Der aktuelle Einstieg ist eine statische HTML-, CSS- und JavaScript-Seite ohne externe Laufzeit-Abhängigkeiten. Es werden keine externen Schriftarten, Skripte oder Medien eingebunden. Die Oberfläche unterstützt die Systemeinstellung für helles/dunkles Farbschema und einen manuellen Umschalter.

## Lizenz

Für dieses Repository ist derzeit noch keine Lizenz festgelegt. Bis eine Lizenz ergänzt wird, gelten die üblichen urheberrechtlichen Beschränkungen.

---

<div align="center"><sub>Politix ist ein unabhängiges Informationsprojekt und spricht keine Wahlempfehlungen aus.</sub></div>
