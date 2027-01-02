# AGENTS.md

## Verbindliche Regeln

1. **Aktualität:** Heutiges Datum ist der 02.01.2027. Dein Trainingswissen über Wahlen, Termine, Ergebnisse und Politiker ist veraltet.
2. **Quellenpflicht:** Verwende für Wahltermine, Ergebnisse und politische Fakten ausschließlich Daten aus den Dateien im Repo oder aus abgerufenen offiziellen Quellen (z. B. Bundeswahlleiterin, Landeswahlleiter, Bundestag), niemals dein Gedächtnis. Jede inhaltliche Aussage braucht eine Quell-URL und ein Datum; sonst wird sie nicht angezeigt. Nichts erfinden. Bei fehlenden Daten steht "keine Angabe".
3. **Lücken markieren:** Wenn eine Quelle fehlt oder ein Fakt nicht belegbar ist, markiere die Lücke klar statt zu raten.
4. **Neutralität & Gleichbehandlung:** Alle Parteien, Argumente und Programme werden im selben Schema, mit gleichem Umfang und gleicher Darstellungslogik behandelt. Reihenfolge nicht wertend (alphabetisch, sofern keine andere neutrale fachliche Ordnung nötig ist). Parteifarben werden nie als Akzent für Bedienelemente benutzt. Ausnahme sind ausschließlich Datenvisualisierungen (Karten, Balken, Punkte, Parteiseiten): Dort gelten die offiziellen Farben aus `src/lib/party-colors.mjs`. Kartenhintergrund, Grenzen und Legenden nutzen Theme-Variablen.
5. **Keine externen Abhängigkeiten beim Laden:** Keine externen Requests beim Laden, kein Tracking. Schriften und Icons lokal.
6. **Sprache/Encoding:** Alle Texte auf Deutsch mit echten Umlauten, UTF-8.
7. **Arbeitsweise:** Arbeite jede Aufgabe selbstständig bis zum Ende, stelle keine Rückfragen, behebe gefundene Probleme sofort selbst, teste lokal, committe am Ende und pushe sichere, geforderte Commits direkt per Git.
8. **Commit-Gate:** Vor jedem Commit müssen `npm run build` und `npm test` mit Exit-Code 0 durchlaufen. Schlägt einer der beiden fehl, wird nicht committet, sondern zuerst repariert.
9. **Löschregel:** Dateien nie löschen, ohne per Suche (z. B. `rg <name>`) zu belegen, dass nichts sie mehr verwendet. Den Beleg im Commit dokumentieren.
10. **Ein Commit, eine Aufgabe:** Pro Commit genau eine abgeschlossene Aufgabe, keine Vermischung unabhängiger Änderungen.
11. **Git-Identität:** Commits und Pushes werden ausschließlich vom Account `syphon161` ausgeführt. Niemals von OpenCode oder von Apruzzese Francesco committen oder pushen. Keine Co-Author-Trailer und keine Co-Autoren in Commit-Messages, auch nicht von OpenCode.
12. **Keine Em Dashes:** Das Zeichen Em Dash (U+2014) ist verboten, ebenso der En Dash (U+2013). Sätze so umformulieren, dass kein Gedankenstrich nötig ist. Keine Bindestriche als Ersatz verwenden. Stattdessen Komma, Doppelpunkt, Punkt oder Klammern nutzen. Gilt für Antworten, Texte, Codehinweise, Kommentare und Dokumentation. Ausnahme: In wörtlichen Zitaten aus externen Quellen und in deren Originaltiteln sind diese Zeichen erlaubt, wenn die Quelle sie enthält.
13. **CSS-Dateien:** CSS-Dateien nie komplett neu schreiben. Änderungen nur punktuell und gezielt vornehmen.
14. **Git Push:** Niemals force-pushen. Vor jedem Push `git pull --rebase` ausführen.

## Projekt: Build, Start, Test

- **Paketmanager/Runtime:** Node.js (siehe `package.json`, engines: `>=22`), npm.
- **Abhängigkeiten installieren:** `npm install`
- **Lokal starten (Dev):** `npm run dev` (Astro Dev-Server)
- **Build:** `npm run build`
  - läuft Datenvalidierung, KI-Summary-Checks, Neutralitätsreport, Wahltermin-Check, Astro-Build, OG/Sitemap/Search/RSS-Generierung, externen Link-Check und Dist-Optimierung.
- **Tests/Checks lokal:**
  - `npm run test` (Datenvalidierung)
  - `npm run lint` (Neutralitäts-Lint)
  - `npm run check:ki` (KI-Summary-Prüfung)
  - `npm run check:links:internal` (interne Links)
  - `npm run check:locale` (Locale-Parität)
  - `npm run check:headings` (Heading-Hierarchie)
  - `npm run test:snapshot` (Startseiten-Snapshot)
- **Hinweis:** Für lokale Builds ohne externen Link-Check kann `SKIP_LINK_CHECK=1` gesetzt werden.
- **Pre-push-Hook:** `npm run hooks:install` installiert `scripts/hooks/pre-push`. Der Hook führt vor jedem Push `npm run build` und `npm test` aus und blockiert den Push bei Exit-Code ungleich 0.
  - Externer Link-Check läuft standardmäßig **nur alle 7 Pushes** (Counter in `.git/push-count`).
  - Marker in der Commit-Message steuern das Verhalten:
    - `[check-links]` = Link-Check erzwingen (läuft sofort)
    - `[skip-links]` = Link-Check überspringen (auch beim 7. Push)
  - Standard-Push: `git push` (Link-Check meist übersprungen, schneller).
  - Link-Check erzwingen: `[check-links]` in Commit-Message schreiben.
