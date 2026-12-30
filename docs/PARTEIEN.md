# Parteien auf /parteien

Stand: 2026-12-24

## Kriterium

Eine Partei gehört in die Parteien-Übersicht, wenn mindestens eine der folgenden Bedingungen erfüllt ist:

1. **Anspruch auf staatliche Teilfinanzierung nach § 18 Abs. 4 PartG**: mindestens 0,5 % der gültigen Listenstimmen bei der jeweils letzten Bundestags- oder Europawahl oder 1,0 % bei einer Landtagswahl. Parteien nationaler Minderheiten sind von dieser Schwelle ausgenommen.
2. **Sitz im Bundestag oder in einem Landtag.**

Rechtsquelle: [§ 18 PartG](https://www.gesetze-im-internet.de/partg/__18.html) (abgerufen 2026-12-23).

Für die Prüfung wurden die amtlichen Ergebnisse der [Bundestagswahl 2025](https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/bund-99.html), der [Europawahl 2024](https://www.bundeswahlleiterin.de/europawahlen/2024/ergebnisse/bund-99.html) und die im Repo hinterlegten letzten Landtagswahlergebnisse (`src/data/landtagswahlen.json`, Quellen je Zeile) herangezogen. Zusätzlich wurde die [Festsetzung der staatlichen Mittel für das Jahr 2025](https://www.bundestag.de/resource/blob/1149698/finanz_25.pdf) des Deutschen Bundestags (Stichtag 31.12.2025) geprüft.

**Grenzen der Prüfung:** Die amtliche Festsetzung ist ein Jahresstand (2025). Mandatswechsel, Parteifusionen oder Abspaltungen nach diesem Stichtag (etwa in Bremen) können den Anspruch verändern. Die nächste Festsetzung (für 2026) wird erst 2027 veröffentlicht. Die Übersicht wird bei Vorliegen neuer amtlicher Daten nachgeführt.

## Ergebnis: Parteien mit Anspruch

Die amtliche Festsetzung für 2025 nennt 21 anspruchsberechtigte Parteien. CDU und CSU werden auf der Seite gemeinsam als CDU/CSU geführt. Damit sind 20 Einträge auf /parteien nötig. Sieben dieser Einträge wurden am 2026-12-24 auf ausdrücklichen Wunsch entfernt (siehe Abschnitt „Entfernt“); auf /parteien verbleiben 13 Einträge mit Anspruch sowie die beiden Bestandseinträge DKP und Die Heimat.

| Partei | Amtliche Grundlage (Beleg) | Auf /parteien? |
|---|---|---|
| CDU/CSU | BTW 2025 28,6 %, EU 2024 30,0 % (CDU 23,7 + CSU 6,3), Bundestagssitze | ja (`cdu-csu`) |
| AfD | BTW 2025 20,8 %, EU 2024 15,9 %, Bundestagssitze | ja (`afd`) |
| SPD | BTW 2025 16,4 %, EU 2024 13,9 %, Bundestagssitze | ja (`spd`) |
| Bündnis 90/Die Grünen | BTW 2025 11,6 %, EU 2024 11,9 %, Bundestagssitze | ja (`gruene`) |
| Die Linke | BTW 2025 8,8 %, EU 2024 2,7 %, Bundestagssitze | ja (`linke`) |
| SSW | 1 Sitz im Bundestag; 5,7 % und 4 Sitze im Landtag Schleswig-Holstein 2022; als Minderheitenpartei von der Sperrklausel ausgenommen | **war nicht erfasst, wurde ergänzt** (`ssw`) |
| FDP | BTW 2025 4,3 %, EU 2024 5,2 %, Landtagssitze | ja (`fdp`) |
| BSW | BTW 2025 5,0 %, EU 2024 6,2 %, Landtagssitze | ja (`bsw`) |
| FREIE WÄHLER | BTW 2025 1,5 %, EU 2024 2,7 %, Landtagssitze | ja (`freie-waehler`) |
| Volt | BTW 2025 0,7 %, EU 2024 2,6 %, Hamburg 2025 3,2 % | ja (`volt`) |
| Tierschutzpartei | BTW 2025 1,0 %, EU 2024 1,4 %, Landtagswahlen 2,3 % (Saarland 2022) | ja (`tierschutzpartei`) |
| Die PARTEI | BTW 2025 0,5 %, EU 2024 1,9 %, NRW 2022 1,1 % | ja (`die-partei`) |
| ÖDP | EU 2024 0,6 %, Bayern 2023 1,8 % | ja (`oedp`) |
| FAMILIE | EU 2024 0,6 %, ein Sitz im Europäischen Parlament | entfernt am 2026-12-24 auf Wunsch (`familien-partei`) |
| PdF | EU 2024 0,6 %, ein Sitz im Europäischen Parlament | entfernt am 2026-12-24 auf Wunsch (`partei-des-fortschritts`) |
| dieBasis | Saarland 2022 1,4 %, Schleswig-Holstein 2022 1,1 %, Niedersachsen 2022 1,0 % | entfernt am 2026-12-24 auf Wunsch (`die-basis`) |
| FREIE SACHSEN | Sachsen 2024 2,2 % | entfernt am 2026-12-24 auf Wunsch (`freie-sachsen`) |
| BVB/FREIE WÄHLER | Brandenburg 2024 2,6 %; eigene Landespartei, nicht Teil der Bundesvereinigung Freie Wähler | entfernt am 2026-12-24 auf Wunsch (`bvb-freie-waehler`) |
| TIERSCHUTZ hier! | Sachsen 2024 1,0 %, Thüringen 2024 1,0 %; eigenständige Partei, nicht die Tierschutzpartei | entfernt am 2026-12-24 auf Wunsch (`tierschutz-hier`) |
| Bündnis Deutschland | in der amtlichen Festsetzung 2025 anspruchsberechtigt (Mandate u. a. aus der früheren Bremischen Bürgerschaft-Fraktion) | entfernt am 2026-12-24 auf Wunsch (`buendnis-deutschland`) |

## Ergebnis: Parteien ohne Kriteriumserfüllung

Diese Parteien erfüllen das Kriterium nach der geprüften Datenlage nicht. DKP und Die Heimat bleiben als Bestandseinträge sichtbar. Die Piratenpartei wurde am 2026-12-23 auf ausdrücklichen Wunsch aus der Übersicht entfernt.

| Partei | Geprüfte Ergebnisse | Status auf /parteien |
|---|---|---|
| Piratenpartei Deutschland | BTW 2025 0,0 %, EU 2024 gerundet 0,5 % (unter der Schwelle; nicht in der amtlichen Festsetzung 2025), kein Landtagssitz | entfernt auf Wunsch (`piraten`) |
| DKP | BTW 2025 nicht separat ausgewiesen (Übrige), EU 2024 0,0 %, kein Landtagssitz, nicht in der amtlichen Festsetzung 2025 | bleibt (`dkp`) |
| Die Heimat (vormals NPD) | BTW 2025 nicht separat ausgewiesen (Übrige), EU 2024 0,1 %, kein Landtagssitz, nicht in der amtlichen Festsetzung 2025 | bleibt (`die-heimat`) |

### Weitere geprüfte Fälle ohne Aufnahme

- **Bürger in Wut (BiW):** Nach dem Stichtag der Festsetzung 2025 wieder eigenständig und seit August 2026 mit Sitzen in der Bremischen Bürgerschaft vertreten. Die amtliche Festsetzung 2025 führt stattdessen Bündnis Deutschland. Der Fall wird erst mit der Festsetzung 2026 abschließend bewertet; bis dahin keine Aufnahme. Quellen: [Bremische Bürgerschaft: Fraktionen](https://www.bremische-buergerschaft.de/index.php?id=73), [Festsetzung 2025](https://www.bundestag.de/resource/blob/1149698/finanz_25.pdf).
- **bunt.saar:** 1,4 % bei der Landtagswahl Saarland 2022, aber laut vorliegenden Quellen eine Wählervereinigung und keine Partei im Sinne des PartG. Deshalb nicht nach dem Parteien-Kriterium aufgenommen. Quelle: [Wahlergebnis Saarland 2022](https://wahlergebnis.saarland.de/LTW).

## Was wurde ergänzt

Für alle neu aufgenommenen Parteien wurden Einträge im gleichen Raster angelegt:

- `src/data/parties.json` (und synchron `data/parties.json`): Profil, Programmquelle, sechs Themenfelder (Wirtschaft, Migration, Klima, Soziales, Sicherheit, Wohnen) mit Quelle und Datum. Wo der geprüfte Programmauszug keine Angabe enthält, steht ausdrücklich „Keine Angabe“ statt einer Vermutung.
- `src/data/logos.json`: Alle 15 derzeit gelisteten Einträge haben ein lokales Logo. Am 2026-12-24 wurden Die PARTEI (`public/parteien/die-partei.svg`, Quelle: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Die_PARTEI_Logo.svg), Public Domain laut Dateiseite, Urheber laut Commons: Lumu) und Die Heimat (`public/parteien/die-heimat.svg`, Quelle: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Heimat-Logo2.svg), Public Domain laut Dateiseite, Urheber laut Commons: Die HEIMAT) ergänzt; Markenzeichenrechte können unberührt bleiben. SSW nutzt `public/parteien/ssw.svg`.
- `src/data/compass.json`: SSW mit allen 75 Thesen als „keine Aussage im Programm“ eingetragen, bis eine belegte Position vorliegt. Die am 2026-12-24 entfernten Parteien wurden nicht in den Kompass aufgenommen.
- `data/programme-zusammenfassung.json`: SSW-Auszüge mit Seitenangaben aus dem Wahlprogramm 2025; die am 2026-12-24 entfernten Parteien nutzten die Zusammenfassung aus `parties.json` (ohne Seitenangabe) als Fallback und sind dort nicht mehr enthalten.
- `src/data/btw2025.json`: SSW-Zweitstimmenergebnis 0,2 % (bundesweit) und 4,0 % in Schleswig-Holstein ergänzt; die Sonstige-Restposition entsprechend angepasst.

## Entfernt

- **Piratenpartei Deutschland** am 2026-12-23 auf ausdrücklichen Wunsch: Einträge aus `parties.json`, `compass.json`, `programme-zusammenfassung.json`, `logos.json` und `landesparteien.json` entfernt; die Logo-Datei `public/parteien/piraten.svg` wurde gelöscht, nachdem `rg piraten.svg` keine Referenz mehr fand. Amtliche Wahlergebnisse in `btw2025.json` und `landtagswahlen.json` bleiben als historische Daten erhalten.
- **FAMILIE, PdF, dieBasis, FREIE SACHSEN, BVB/FREIE WÄHLER, TIERSCHUTZ hier! und Bündnis Deutschland** am 2026-12-24 auf ausdrücklichen Wunsch: Einträge aus `src/data/parties.json` (synchron `data/parties.json`), `src/data/logos.json`, `src/lib/party-criterion.mjs`, `src/lib/party-colors.mjs`, `src/pages/parteien.astro`, `src/pages/parteien/[id].astro`, `src/pages/vergleich.astro` und der Kartenlegende `src/components/ConstituencyMap.astro` entfernt; ebenso die Namenszuordnungen in `scripts/lib/data-verification.mjs` (die Tierschutzpartei `tierschutzpartei` bleibt unberührt). Für diese sieben Parteien waren keine lokalen Logo-Dateien vorhanden, daher wurde keine Datei gelöscht. Amtliche Wahlergebnisse in `src/data/landtagswahlen.json` und `src/data/btw2025-wahlkreise-detail.json` bleiben als amtliche/historische Daten erhalten (die Validierung meldet die historischen Landtagsergebnisse deshalb als nicht mehr in `parties.json` geführt).

## Offene Lücken

- **Logos:** Für alle 15 derzeit gelisteten Einträge liegt ein lokales Logo vor.
- **Kompass:** Nur SSW ist mit „keine Aussage“ aufgenommen. Weitere Einträge brauchen geprüfte Programmstellen.
- **Programmauszüge mit Seitenangabe:** Nur für SSW vorhanden. Bei anderen neuen Parteien zeigt die Detailseite die Profil-Zusammenfassung ohne Seitenangabe.
- **Parteifarben:** SSW hat eine belegte Farbe (`#003C8F`). Für neue Parteien ohne belegte Farbe nutzt die Darstellung die neutrale Ersatzfarbe.
