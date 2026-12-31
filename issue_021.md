# Issue: Version an fünf Stellen gepflegt (root + 4 Workspace-Pakete + Health-Endpoint)

**Problem:** Die Versionsnummern müssen manuell und konsistent über root, 4 Workspace-Pakete und einen Health-Endpoint gepflegt werden. Inkonsistenzen führen zu Verwirrung und fehlerhaften Deployments.

**Vorschlag:**
- Versionsverwaltung zentralisieren (z.B. single source of truth)
- automatisches Version-Bumping bei Releases
- Validierung dass alle Pakete gleiche Version haben
- Health-Endpoint reflektiert aktuelle Version

**Akzeptanzkriterien:**
- [ ] Version ist single source of truth in root-package.json
- [ ] Alle Workspace-Pakete übernehmen Version automatisch
- [ ] Health-Endpoint zeigt korrekte Version
- [ ] Release-Prozess bumpgt Version konsistent

**Schweregrad:** medium
**typ:** maintenance