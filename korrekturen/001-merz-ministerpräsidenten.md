# Korrektur: Falsche Zuschreibung von Ministerpräsidenten-Einsetzung

## Problem

In der KI-Tageszusammenfassung für 2026-12-31 stand unter "Das Wichtigste":
> "Merz stellt erstmals einen Ministerpräsidenten"

Dies ist **falsch** und vertauscht die Verhältnisse. Bundeskanzler Merz setzt keine Ministerpräsidenten ein – das ist eine Ländersache. Gemeint war, dass die **AfD** erstmals einen Ministerpräsidenten gestellt hat (Ulrich Siegmund in Sachsen-Anhalt).

## Herkunft des Fehlers

Die Quelle (Deutsche Welle: "Koalitionsstreit, Wahlen, AfD - 2027 Schicksalsjahr für Kanzler Merz?") lautet ursprünglich:
> "Die AfD überholt die Partei von Kanzler Merz und stellt erstmals einen Ministerpräsidenten."

Die KI-Zusammenfassung hat die Subjekt-Objekt-Rolle vertauscht: Aus "Die AfD stellt" wurde fälschlicherweise "Merz stellt".

## Betroffene Daten

- `abwaegen/data/brief/daily-summaries.json` Zeile 164
- `abwaegen/data/brief/2026-12-31.json` Zeile 17
- `abwaegen/data/brief/2026-12-31.json` Zeile 121 (KI-Entwurf der DW-Meldung)
- `data/brief.json` Zeile 81
- `data/brief/index.json` (überschriftartig)

## Korrektur

Die Aussage muss lauten:
> "Die AfD überholt die Partei von Kanzler Merz und stellt erstmals einen Ministerpräsidenten."

Oder präziser:
> "Die AfD überholt die CDU und stellt erstmals einen Ministerpräsidenten (Ulrich Siegmund in Sachsen-Anhalt)."

## Pipeline-Änderung

Jede KI-Zusammenfassung muss künftig gegen den Quelltext geprüft werden. Im Zweifel darf nur die Originalüberschrift (bzw. der Originaltitel der Meldung) erscheinen. Eine automatische Verfremdung von Inhalten durch Vertauschung von Akteuren ist zu unterlassen.

Siehe auch: `src/lib/brief-core.mjs` Zeile 809ff (Zuordnung von Zusammenfassungssätzen zu Meldungen) und `abwaegen/src/lib/brief-core.mjs` für den Abgleich-Algorithmus.
