# Design

## Prinzip
Ruhig, lesbar, prüfbar. Keine aggressiven Conversion-Muster, keine parteipolitische Farbkommunikation.

## Tokens (Quelle: `src/styles/global.css`)
- Farben: `--paper`, `--ink`, `--ink-soft`, `--line`, `--surface`, `--accent` (+ Dark/High-Contrast Varianten)
- Typografie: Source Serif 4 (Überschriften), IBM Plex Sans (UI/Body)
- Radien/Schatten/Abstände: über CSS-Variablen im Global-Stylesheet

## Komponenten / Muster
- `.page-hero`: Seiteneinstieg (Kicker, H1, Decktext, Meta/Badges)
- `.notice`: Hinweise/Kontext (neutral)
- `.card` / `.grid-2`: Inhaltskarten
- `.badge`: Status/Meta (inkl. `warn`/`ok`)
- `.btn`: Aktionen (z. B. Drucken, Teilen, Suche)

## Modi
- Hell/Dunkel: System (`prefers-color-scheme`) + manueller Toggle (gespeichert)
- Hoher Kontrast / Textgröße: über Einstellungen (gespeichert)

## Accessibility
- Sichtbarer Fokus (`:focus-visible`)
- Skip-Link auf `#main`
- `prefers-reduced-motion` respektieren
- Touch-Ziele auf Mobilgeräten mindestens 44px
- Bilder: informativ = beschreibender Alt-Text, dekorativ = `alt=""`
