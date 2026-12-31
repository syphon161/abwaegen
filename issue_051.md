# Issue: Locale Parity - Viele Seiten nur teilweise verfügbar

**Problem:** 105 Sprachlücken über 15 Seiten hinweg. Die meisten Sprachversionen (en, fr, tr, es, it, pl, pt) sind nur "teilweise" verfügbar, das heißt, der Inhalt fällt zeilenweise auf Deutsch zurück, anstatt vollständig in der Zielsprache zu sein. Drei Seiten (swiper, aussagen, versprechen) sind sogar nur auf Deutsch verfügbar und werden im Sprachumschalter nicht angeboten.

**Vorschlag:**
- Prioritize translation of high-traffic pages (index, brief, wahlen, parteien, argumente)
- Implement automated translation workflow or crowdsource translations
- Add build-time warning when translation completeness drops below 100%
- Document which pages are critical for each language and track progress

**Akzeptanzkriterien:**
- [ ] Alle 15 Seiten haben deutschen Ursprungsstatus "vollständig"
- [ ] Minimal 90% der Inhalte pro Seite sind in alle Sprachen übersetzt
- [ ] Sprachumschalter zeigt nur Sprachen an, die vollständige Übersetzungen haben
- [ ] Build-Fails wenn neue Seiten hinzugefügt werden ohne Übersetzungen

**Schweregrad:** medium
**Typ:** i18n
