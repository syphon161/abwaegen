# Korrektur: Frage zur Cannabis-Teillegalisierung aktualisiert

## Problem

Die Wahlthemen-Frage für das Thema Cannabis lautete noch "Soll der Besitz und Konsum von Cannabis für Erwachsene legalisiert werden?". Das passt nicht zur Rechtslage seit dem 1. April 2024, da seit diesem Datum die Teillegalisierung von Cannabis gilt (Gesetz über den Umgang mit Cannabis, CanG). Die Frage musste daher auf den Fortbestand der Teillegalisierung zugespitzt werden.

## Betroffene Daten

- `src/data/argument-themen.json` und `data/argument-themen.json`, Thema `cannabis`
  - `question`: "Soll die Teillegalisierung von Cannabis bestehen bleiben?"
  - `question_i18n.de`: gleicher Text
  - `stand`: 2027-01-02
  - Pro-Argument 1 (Bundesministerium für Gesundheit, https://www.bundesgesundheitsministerium.de/, 2027-01-02): qualitätsgesicherte Abgabe in regulierten Geschäften und Zurückdrängen von Schwarzmarktstrukturen.
  - Pro-Argument 2 (ifo Institut, https://www.ifo.de/, 2027-01-02): Steuereinnahmen aus dem legalen Cannabis-Markt für Gesundheitsprävention und Schulbildung.
  - Pro-Argument 3 (drugcom.de, https://www.drugcom.de/, 2027-01-02): Kontrollierte Regulierung ermöglicht Altersbeschränkungen und Aufklärung.
  - Contra-Argument 1 (Suchtforschungsdaten, https://www.destatis.de/, 2027-01-02): Mögliche Erhöhung des Konsumumfangs insbesondere bei Jugendlichen.
  - Contra-Argument 2 (Kriminalpolizeiliche Daten, https://www.bmi.bund.de/, 2027-01-02): Schwarzmarkt bleibt bei zu restriktiver oder zu teurer Regulierung möglich.
  - Contra-Argument 3 (Verkehrsministerium, https://www.bmv.de/, 2027-01-02): Erhöhtes Unfallrisiko durch Fahrten unter Cannabis-Einfluss.
- `src/data/compass-infos.json` und `data/compass-infos.json`, Eintrag `q38`
  - `simple`: "Soll die Teillegalisierung von Cannabis bestehen bleiben?"
  - Fachbegriff "Legalisierung" ersetzt durch "Teillegalisierung" mit angepasster Erklärung.

## Korrektur

Alle Pro- und Contra-Texte bewerten nun das Bestehen der Teillegalisierung statt einer künftigen Legalisierung als Forderung. Jedes Argument erhält einen direkten Quellenlink (sourceUrl) mit Quellenlabel und Quellenangabe. Das Datum der Änderung ist der 02.01.2027.

## Pipeline-Änderung

Nach der Datenänderung sind `npm run build` und `npm test` durchzulaufen. Der Suchindex unter `public/search-index.json` wird durch `scripts/generate-search-index.mjs` neu generiert und ist gitignored. Die englischen i18n-Felder bleiben wie bei allen anderen Themen unbefüllt (Leerstring), da keine eigene englische Übersetzung vorliegt.
