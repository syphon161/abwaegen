# Übersetzungsleitfaden

## Ziel
Sinnklar, neutral und natürlich. Keine wortwörtlichen Übersetzungen.

## Regeln
- Bedeutung vor Wortlaut: kurze, klare Sätze.
- Neutraler Ton: keine Wertung, keine Empfehlung, keine parteiischen Formulierungen.
- Begriffe konsistent halten (z. B. Daily Brief, Wahlkompass, KI-Entwurf/AI draft).
- Zahlen, Daten, Quellen, Namen und Zitate nicht verändern. Zitate bleiben in Originalsprache; ggf. sinngemäße Erklärung daneben, aber Quelle/Zitat klar kennzeichnen.
- Wenn eine Übersetzung fehlt: lieber sichtbar offen lassen/auf DE verweisen als raten.

## Technik
- Seiten je Sprache unter `src/pages/<lang>/`.
- Gemeinsame Layout-Texte in `src/layouts/Base.astro`.
- Sprachrouten und Übersetzungsstatus stehen zentral in `src/lib/locale-routes.mjs`.
- Fehlende Übersetzungen: Die Sprachwahl führt zur Startseite der jeweiligen Sprache; der Paritätscheck listet die Seite als nicht übersetzt.
- Veraltete Übersetzungen: Die Seite zeigt den Hinweis „Diese Seite ist noch nicht auf dem aktuellen Stand, Deutsch ist maßgeblich.“ Nach dem Abgleich mit dem deutschen Stand wird die Datei in `CURRENT_TRANSLATIONS` aufgenommen.
- `npm run check:locale` listet fehlende und veraltete Übersetzungen sowie Datenlücken auf; mit `--strict` gelten diese Lücken als Fehler.
- Bei neuen UI-Texten alle Sprachversionen prüfen.
