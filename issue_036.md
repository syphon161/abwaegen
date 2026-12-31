# Issue: UI-Sprache mischt Deutsch und Englisch, kein Sprachumschalter

**Problem:** Die Benutzeroberfläche mischt deutsche und englische Texte ohne konsistente Sprachsteuerung. Es gibt keinen Sprachumschalter, um die UI-Sprache umzustellen.

**Vorschlag:**
- Internationalisierungs-(i18n) System implementieren
- Konfigurierbare UI-Sprache (Deutsch/Englisch)
- Sprachumschalter in den Einstellungen oder Profil-Menü
- Alle UI-Textstrings extrahieren für einfache Übersetzung

**Akzeptanzkriterien:**
- [ ] UI-Sprache kann auf Deutsch oder Englisch eingestellt werden
- [ ] Alle Menü- und Button-Text sind in beiden Sprachen verfügbar
- [ ] Sprachumschaler ist persistent (wird bei Neustart beibehalten)
- [ ] Neue Strings werden i18n-ready hinzugefügt

**Schweregrad:** medium
**typ:** i18n