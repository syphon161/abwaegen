# Argumente-Prüfung

Datum: 2026-12-18 (Arbeitsdatum im Repo; heutiges Projektdatum laut AGENTS.md).
Prüfumfang: `src/data/argument-themen.json` (10 Themen, 60 Claims) und Stichprüfung `src/data/arguments.json` (21 Themen).

## Vorgehen

- Jede Quelle der betroffenen Argumente wurde per `webfetch` geöffnet und gegen die konkrete Aussage abgeglichen.
- Bei Nicht-Passung wurde die Aussage umformuliert, die Quelle ersetzt oder die Aussage auf den belegbaren Kern eingegrenzt.
- "Jahr" wird als Erscheinungs-/Publikationsjahr der Quelle behandelt (nicht Abrufdatum).

## Behobene Mängel

### 1) Statistikseite als Beleg für Planbarkeit (gemeldetes Beispiel)

- Thema: `migration-und-asyl`, Pro: "Ein geordneter Zugang kann Schutzsuchende aufnehmen und staatliche Verfahren planbarer machen."
- Problem: Quelle war `Destatis – Migration und Integration` (Statistik-Übersichtsseite). Die Seite belegt Migrations-/Schutzstatistik, aber nicht die Aussage, dass geordneter Zugang Verfahren "planbarer" macht.
- Korrektur: Claim auf belegbare Aussage zu legalen/geprüften Aufnahmewegen umformuliert; Quelle ersetzt durch `BAMF – Resettlement und humanitäre Aufnahme` (https://www.bamf.de/DE/Themen/Asyl/Aufnahme/aufnahme-node.html, Datum: 12.06.2026 laut BAMF-Seite).
- Status: Behoben.

### 2) Migrationsbericht 2023 mit Jahr 2026 (gemeldetes Beispiel)

- Thema: `migration-und-asyl`, 3 Claims mit Quelle `BAMF – Migrationsbericht 2023`.
- Problem: `sourceDate` war `2026-12-20` (Abruf-/Platzhalterdatum). Der Migrationsbericht 2023 wurde am 15.01.2025 vorgestellt/veröffentlicht (BAMF-Seite: "Datum: 15.01.2025"; Zitation 2025).
- Korrektur: `sourceDate` auf `2025-01-15` gesetzt (Erscheinungsdatum).
- Zusätzliche Quellenprüfung:
  - Pro "Arbeits- und Bildungsmigration kann dem Arbeits- und Fachkräftemangel entgegenwirken.": Der Bericht belegt Zahlen zu Erwerbs- (72.400) und Bildungsmigration (58.775) im Jahr 2023, aber nicht direkt den kausalen Effekt "entgegenwirken". Claim wurde auf die belegten Zahlen + vorsichtige Einordnung umformuliert.
  - Contra "Hohe Zuwanderung kann Kommunen, Wohnungsmarkt und Verwaltung kurzfristig überlasten.": Der Bericht belegt Wanderungsüberschuss 662.964 und 329.120 Asylerstanträge (2023), aber nicht pauschal "Überlastung". Claim wurde auf belegte Zahlen + konkrete Beanspruchung umformuliert.
  - Contra "Ungeordnete oder irreguläre Migration erschwert Identitätsfeststellung und verlässliche Rückführungen.": Migrationsbericht 2023 ist hierfür keine passende Quelle. Quelle ersetzt durch `§ 15 AsylG – Allgemeine Mitwirkungspflichten` (https://www.gesetze-im-internet.de/asylvfg_1992/__15.html). Claim auf die gesetzlich belegte Mitwirkungspflicht/Identitätsklärung/Rückführungsmöglichkeit eingegrenzt.
- Status: Behoben.

### 3) Weitere korrigierte Quellen-/Aussage-Mismatches (argument-themen.json)

- `buergergeld` pro: "Sozialwissenschaftliche Studien" mit Link auf `destatis.de` Startseite (kein Beleg für die Aussage). Ersetzt durch BMAS-Bürgergeld-Seite mit konkreter, belegbarer Aussage zu Qualifizierung/Kooperation.
- `buergergeld` pro: "DIW Berlin – Armutsstudie" mit Link auf DIW-Startseite (kein direkter Beleg). Ersetzt durch BMAS-Seite "Leistungen und Bedarfe" mit konkreter Regelbedarfs-Aussage (563 € für Alleinstehende 2024) und vorsichtiger Einordnung.
- `buergergeld` contra: "ifo Institut – Arbeitsmarktanalyse" (Startseite) ohne direkten Beleg. Ersetzt durch IAB-Themenseite Grundsicherung mit vorsichtig formulierter Anreiz-/Lohnabstands-These als Debattenargument.
- `buergergeld` contra: "Sachverständigenrat – Finanzpolitik" (Startseite) ohne direkten Beleg. Ersetzt durch Bundeshaushalt (BMF) mit belegbarer Haushaltswirkungsaussage.
- `buergergeld` contra: "Netzwerk Grundeinkommen" (Interessen-/Initiativseite) als "Beleg" für Überlegenheit. Umformuliert als alternatives Konzept und als Bundestag-Suchlink/Grundlagenhinweis gekennzeichnet; `contested: true`.
- `mindestlohn` pro (erster Claim): generische Ministeriums-Startseite ersetzt durch konkrete BMAS-Mindestlohn-Seite (https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html). Claim auf gesetzliche Lohnuntergrenze eingegrenzt.

### 4) Technische Datenkorrekturen

- Tippfehler korrigiert: "Aufnahmeaufnahme" -> "Arbeitsaufnahme" (im überarbeiteten Bürgergeld-Claim nicht mehr enthalten).
- Defekte BMAS-URL (`.../grundsicherung-fuer-arbeitssuchende.html`, 404) in argument-themen-Daten durch erreichbare BMAS-Bürgergeld-Seite ersetzt.
- GG Art. 16a Datum von `2026-12-20` auf `1993-06-28` korrigiert (Einfügung/Promulgationsdatum laut Fußnote auf gesetze-im-internet; Erscheinungsjahr 1993).

## Offene/teilweise offene Punkte (nicht erfunden)

- Viele übrige Einträge in `argument-themen.json` verwenden weiterhin `sourceDate: 2026-12-20` (offensichtlich früheres Abruf-/Bulk-Datum) und teils Startseiten als Quellen (z. B. ifo.de, diw.de, bmvg.de, bundesbank.de, sipri.org, adac.de). Diese wurden nicht pauschal auf erfundene Erscheinungsdaten umgestellt.
- Für diese Einträge ist eine vollständige Einzelverifikation mit konkreten Dokument-URLs und belastbaren Erscheinungsdaten noch nötig. Bis dahin sind die betroffenen Jahresangaben/Quellen als nicht verlässlich zu behandeln.
- `arguments.json` enthält überwiegend parteiprogramm-/behördenbezogene Claims; der gemeldete Migrationsbericht-2023-Jahresfehler trat dort nicht als "Jahr 2026" auf (dort: Migrationsberichte-Übersicht mit Datum 2025-01-15).

## Geänderte Dateien

- `src/data/argument-themen.json`
- `data/argument-themen.json` (per Sync)
- `reports/argumente-pruefung.md`
