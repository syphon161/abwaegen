<div align="center">

<img src="public/assets/waage.svg" alt="Waage – Symbol für Abwägen" width="220" />

# Abwägen

### Erst abwägen, dann wählen.

**Nicht neutral behauptet. Prüfbar gemacht.**

Eine quelloffene, statische Informations-Website für politische Themen und Wahlen in Deutschland.  
Abwägen zeigt Informationen mit Quellen, gleichen Regeln und sichtbaren Lücken – ohne Wahlempfehlung, ohne Werbung, ohne Tracking.

[Live](https://abwaegen.de) · [GitHub](https://github.com/syphon161/abwaegen) · [Issues / Feedback](https://github.com/syphon161/abwaegen/issues) · [Regeln](https://abwaegen.de/regeln/) · [Neutralität prüfen](https://abwaegen.de/neutralitaet/)

</div>

## Worum es bei Abwägen geht

Politische Informationen sind oft laut, schnell und schwer einzuordnen. Abwägen versucht deshalb etwas anderes: nicht überzeugen, sondern nachvollziehbar machen.

Die Seite sammelt und ordnet politische Informationen so aufbereitet, dass Menschen selbst prüfen können, was gesagt wird, woher es kommt und was davon belegt ist. Statt eines Neutralitäts-Versprechens setzt Abwägen auf eine offene Methode: gleiche Regeln für alle, offene Quellen, sichtbare Lücken und öffentliche Korrekturen.

## Grundsätze

1. **Kein Neutralitäts-Siegel.** Perspektiven werden nicht versteckt. Stattdessen wird transparent gemacht, wie ausgewählt und eingeordnet wird.
2. **Gleiche Regeln.** Gleicher Maßstab, gleiche Felder, gleicher Platz für vergleichbare Inhalte.
3. **Offene Quellen.** Aussagen werden mit Quelle, Datum und Kontext versehen.
4. **Sichtbare Lücken.** Was fehlt oder unklar ist, wird markiert und nicht überspielt.
5. **Öffentliche Korrektur.** Fehler und mögliche Verzerrungen können gemeldet werden und werden nachvollziehbar korrigiert.

Kurz gesagt: keine Wahlempfehlung, keine Werbung, kein Tracking.

## Was es auf der Website gibt

- **Startseite:** kurzer Einstieg mit Leitbild, „So funktioniert’s“ (Quelle → Einordnung → Prüfung), aktuellem Brief-Teaser, nächster Wahl mit Countdown und einem Prüfstand mit Kennzahlen.
- **Daily Brief:** kuratierte politische Einordnungen mit Primärquellen, Datum und Prüfstatus.
- **Wahlen:** amtliche Wahltermine und Ergebnisse, darunter Bundestagswahl 2025 (Bundesländer/Wahlkreise) sowie letzte Landtagswahlen je Bundesland mit amtlichen Quellen.
- **Parteien:** 15 Parteien im gleichen Raster (Position, Kosten/Umsetzung, Machbarkeit, Kritik, Faktencheck, Quellen). Dazu Landeswerte/Links zu Landesverbänden und Landesprogrammen, damit Unterschiede zwischen Bundes- und Landesebene sichtbar werden.
- **Argumente:** Pro- und Contra-Argumente mit Quellen, Einordnung und Zitier-Export (Text/BibTeX/CSL-JSON).
- **Wahlkompass:** lokaler Vergleich auf Basis von Thesen. Keine Empfehlung, keine Speicherung der Antworten auf dem Server.
- **Quellen-Transparenz:** Quellenregeln, Quellenprofile/-Check, Quellen-Blacklist und sichtbare Warnhinweise bei problematischen Quellen.
- **Vertrauen & Transparenz:** Regeln, Methodik, Neutralitäts-Prüfstand, Korrekturen/Änderungsverlauf, KI-Transparenz, Einstellungen.
- **Barrierefreiheit & Datenschutz:** eigene Seiten für Barrierefreiheit, Datenschutz, Impressum und Einstellungen.

## Sprachen

Die Website ist mehrsprachig verfügbar:

- Deutsch
- English
- Français
- Türkçe
- Español
- Italiano
- Polski

Die Sprachauswahl ist über das Globus-Menü im Header erreichbar. Übersetzungen sollen den Sinn klar und natürlich vermitteln (nicht Wort-für-Wort).

## Technik

- **Framework:** [Astro](https://astro.build/) (statischer Output)
- **Styling:** eigenes CSS mit Design-Tokens (Farben, Abstände, Typografie, Radien, Schatten)
- **Schriften:** lokal gehostete WOFF2-Dateien (Source Serif 4 für Überschriften, IBM Plex Sans für Text/UI)
- **PWA:** Manifest + Service Worker
- **Datenschutzfreundlich:** keine Werbung, kein Tracking
- **Deployment:** Cloudflare Worker mit Static Assets (`dist/`) über `wrangler.toml`

## Automatische Daten-Updates

- **Wahltermine (neu):** `npm run update:wahlen` führt `scripts/fetch-wahlen.mjs` aus, holt Termine für Bundestag + alle 16 Landtage aus offiziellen Quellen (Bundeswahlleiterin/Landeswahlleiter) und der Abgeordnetenwatch-API (ohne Key), speichert `data/wahlen.json` (und `src/data/wahlen.json`) mit Quelle + Abrufdatum. Bei Fehlern bleibt die alte Datei erhalten und es wird eine Warnung ausgegeben. Die Startseite wählt die nächste zukünftige Wahl nur aus dieser Datei.

Die Daten werden täglich aktualisiert (Wahltermine und Daily Brief):

- **GitHub Action:** `.github/workflows/update-brief.yml` läuft täglich per Cron (UTC) und kann manuell per `workflow_dispatch` gestartet werden.
- **Skripte:** `node scripts/update-elections.mjs` (Wahltermine aus wahlrecht.de prüfen/aktualisieren) und `node scripts/fetch-brief.mjs` (Daily Brief aus offiziellen Bundestags-RSS-Quellen).
- **Cloudflare Cron Trigger:** `src/worker.js` ist ein kleiner Worker (Assets + Scheduled Handler). Der Cron in `wrangler.toml` löst täglich den GitHub-Workflow aus, der die Daten aktualisiert und Änderungen commitet.

### Cloudflare Cron einrichten (ohne Secrets im Repo)

Secrets werden **nicht** in der Repo-Konfiguration gespeichert, sondern als Cloudflare-Secrets/Variablen gesetzt. Für lokale Entwicklung gehört `.dev.vars` (siehe `.dev.vars.example`) – `.dev.vars` ist gitignored.

```bash
# Secret in Cloudflare setzen (nicht committen)
npx wrangler secret put GITHUB_TOKEN
```

Benötigte Variablen/Secrets:

- `GITHUB_TOKEN` (**Cloudflare Secret**, Pflicht für Cron-Dispatch): GitHub Fine-grained Personal Access Token mit **Actions: Read and write** (nur für dieses Repo). Gratis erstellen: GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens.
- `GITHUB_REPO` (optional, Variable): Standard `syphon161/abwaegen`.
- `GITHUB_WORKFLOW` (optional, Variable): Standard `update-brief.yml`.
- `CRON_TEST_TOKEN` (optional, Secret): schützt den lokalen/manuellen `/__scheduled`-Test-Endpunkt.
- `CLOUDFLARE_ACCOUNT_ID` (optional, nur für REST-Fallback von `scripts/fetch-brief.mjs`): Cloudflare Dashboard → Workers & Pages → Account ID (kostenloser Account reicht).
- `CLOUDFLARE_API_TOKEN` / `CF_AI_TOKEN` (optional, nur für REST-Fallback): Cloudflare Dashboard → My Profile → API Tokens → Create Token (kostenlos; für Workers AI entsprechendes Recht vergeben).

Hinweise:
- **Keine API-Keys im Repo/Client-Code.** Der Worker nutzt nur `env.*` Bindings/Secrets; Client-Code enthält keine Secrets.
- Workers-AI-Binding (`AI`) ist in `wrangler.toml` als Binding konfiguriert (kein Secret).

Lokaler Test des Cron-Triggers:

```bash
npm run build
npx wrangler dev --test-scheduled
# In einem zweiten Terminal:
curl "http://127.0.0.1:8787/__scheduled?cron=17+4+*+*+*"
```

Ohne `GITHUB_TOKEN` meldet der Worker lokal einen übersprungenen Trigger (kein Secret im Repo nötig).

## Lokal starten

Voraussetzung: Node.js (empfohlen: aktuelle LTS-Version) und npm.

```bash
npm install
npm run dev
```

Danach läuft die Seite lokal im Astro-Dev-Server.

Weitere nützliche Befehle:

```bash
npm run build    # Produktionsbuild + Sitemap
npm run preview  # lokalen Preview-Server starten
npm run update:wahlen # Wahltermine (Bund/Länder) aus offiziellen Quellen + Abgeordnetenwatch aktualisieren
npm run fetch:brief   # Brief-Daten manuell aktualisieren
node scripts/update-elections.mjs  # Wahltermine manuell prüfen/aktualisieren
```

## Mitmachen und Fehler melden

Fehler, fehlende Quellen oder mögliche Verzerrungen kannst du öffentlich melden. Am hilfreichsten ist eine Meldung mit:

- Link zur betroffenen Seite
- kurzer Beschreibung des Problems
- wenn möglich einer besseren Primärquelle

Meldung erstellen: [GitHub Issues](https://github.com/syphon161/abwaegen/issues)

## Hinweise zur Transparenz

- Abwägen ist ein unabhängiges Informationsprojekt.
- Inhalte werden mit Quellen und Prüfhinweisen veröffentlicht.
- KI kann bei Entwürfen oder Struktur helfen, wird aber nicht ungeprüft als Tatsache übernommen. Details: [KI-Transparenz](https://abwaegen.de/ki-transparenz/).
- Für Barrieren, Fehler oder Korrekturen gibt es öffentliche Meldewege.

## Credits

Danke an die Mitwirkenden, deren Beiträge in das Projekt eingeflossen sind:

- [@Vibes-repos](https://github.com/Vibes-repos) für Beiträge aus [PR #10](https://github.com/syphon161/abwaegen/pull/10) (SEO/Meta-Verbesserungen, strukturierte Daten, Sitemap/Robots, Zitat-Button/Sharing-Verbesserungen, PWA-/Icon-Anpassungen; selektiv in `main` übernommen)

## Lizenz

Dieses Repository steht unter der [MIT-Lizenz](LICENSE).
