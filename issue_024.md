# Issue: Graceful Shutdown (SIGINT/SIGTERM) – laufende Schreibvorgänge und Verbindungen brechen hart ab

**Problem:** Bei Abbruch des Prozesses (SIGINT/SIGTERM) werden laufende Schreibvorgänge und Datenbank-Verbindungen hart abgebrochen. Es kann zu Datenkorruption oder Datenverlust kommen, wenn der Prozess nicht sauber heruntergefahren wird.

**Vorschlag:**
- Signal-Handler für SIGINT und SIGTERM implementieren
- Aktive Verbindungen und Schreibvorgänge vor Beenden warten (Timeout)
- Datenbank-Transaktionen vorzeitig committen oder rollen
- Cleanup-Routine für temporäre Ressourcen

**Akzeptanzkriterien:**
- [ ] Prozess wartet auf laufende Schreibvorgänge (konfigurierbarer Timeout)
- [ ] Datenbank-Verbindungen werden sauber geschlossen
- [ ] Keine Datenkorruption bei normalem Herunterfahren
- [ ] Artifact-Sicherung vor Beenden möglich

**Schweregrad:** medium
**typ:** reliability