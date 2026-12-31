# Issue: Keine Security-Headers (CSP, X-Content-Type-Options, X-Frame-Options) weder im Server noch in Electron

**Problem:** Sicherheitshader fehlen komplett. Es werden keine Content-Security-Policy (CSP), X-Content-Type-Options und X-Frame-Headers gesetzt - sowohl im Web-Server als auch in der Electron-Desktop-App. Dies erhöht die Angriffsfläche für XSS und Clickjacking.

**Vorschlag:**
- Security-Headers im Web-Server (middleware) implementieren
- CSP auf notwendige Ressourcen beschränken
- X-Content-Type-Options: nosniff setzen
- X-Frame-Options: DENY oder SAMEORIGIN für Electron-App konfigurieren
- Sicherheitsheaders auch in Electron-main Prozess via CSP-Native-Module

**Akzeptanzkriterien:**
- [ ] CSP-Header sind in Responses vorhanden
- [ ] X-Content-Type-Options: nosniff gesetzt
- [ ] X-Frame-Options gesetzt (DENY/SameOrigin)
- [ ] Keine kritischen Security-Headers fehlen (Lighthouse/axe Check)

**Schweregrad:** high
**typ:** security