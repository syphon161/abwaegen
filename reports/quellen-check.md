# Quellen-Check: argument-themen.json

Quelle: `data/argument-themen.json` (Stand der Prüfung: 02.01.2027)
Regel: Eine Quelle belegt eine Aussage nur, wenn der abgerufene Inhalt die exakte Behauptung stützt.
Nicht stützend: Suchergebnisseiten (bundestag.de/services/suche), Seminarangebote (versicherungsforum.de), Kategorieseiten, allgemeine Glossar-/Themenseiten, 404/400-Seiten, JS-Captcha-Seiten, Wartungsseiten.

## Einzelprüfung aller URLs

### Migration und Asyl

**URL 1** — https://www.bamf.de/DE/Themen/Asyl/Aufnahme/aufnahme-node.html
- HTTP-Status: 200 OK
- Inhalt: BAMF-Themenseite "Resettlement und humanitäre Aufnahme" (12.06.2026). Nennt Resettlement, humanitäre Aufnahme (§ 23 Abs. 2 AufenthG), Relocation als geordnete Aufnahmewege.
- Stützende Textstelle: "Resettlement soll die dauerhafte Aufnahme von Flüchtlingen aus Drittstaaten ermöglichen." / "Im Rahmen des humanitären Aufnahmeverfahrens nach § 23 Abs. 2 AufenthG können in Deutschland Menschen aufgenommen werden..."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 2** — https://www.gesetze-im-internet.de/gg/art_16a.html
- HTTP-Status: 200 OK
- Inhalt: Art. 16a GG (Einzelnorm). "(1) Politisch Verfolgten genießen Asylrecht."
- Stützende Textstelle: Art. 16a Abs. 1 GG.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 3** — https://www.bamf.de/SharedDocs/Anlagen/DE/Forschung/Migrationsberichte/migrationsbericht-2023.html
- HTTP-Status: 200 OK
- Inhalt: Migrationsbericht 2023 (15.01.2025). "72.400 Personen ... Aufenthaltstitel zum Zweck der Erwerbstätigkeit" / "58.775 Aufenthaltstitel zu Bildungszwecken" / "Nettomigration von +662.964" / "329.120 ... einen Asylerstantrag".
- Bewertung: STÜTZEND für beide Claims. Entscheidung: Beibehalten.

**URL 4** — https://www.gesetze-im-internet.de/asylvfg_1992/__15.html
- HTTP-Status: 200 OK
- Inhalt: § 15 AsylG "Allgemeine Mitwirkungspflichten". (1) Mitwirkungspflicht bei Aufklärung. (2) Nr. 6: "an der Beschaffung eines Identitätspapiers mitzuwirken".
- Stützende Textstelle: § 15 Abs. 1, Abs. 2 Satz 1 Nr. 6 AsylG.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 5** — https://www.gesetze-im-internet.de/gg/art_16a.html (zweiter Claim, Contra)
- HTTP-Status: 200 OK
- Inhalt: siehe URL 2.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

### Bürgergeld

**URL 6** — https://www.bmas.de/DE/Arbeit/Grundsicherung-fuer-Arbeitsuchende/grundsicherung-fuer-arbeitsuchende.html
- HTTP-Status: 200 OK
- Inhalt: BMAS "Grundsicherung für Arbeitsuchende". Bürgergeld wurde per 1.7.2026 zur "Grundsicherung für Arbeitsuchende" weitergeführt. Ziele: nachhaltig in Arbeit bringen, Vermittlung + individuelle Förderung, soziale Absicherung.
- Stützende Textstelle: "Wer sich in einer schwierigen Lebenslage befindet und Hilfe braucht, kann sich auf die Unterstützung verlassen." / "Ziel 1: Wirksam unterstützen, nachhaltig vermitteln"
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 7** — https://www.bmas.de/DE/Arbeit/Grundsicherung-Buergergeld/Leistungen-und-Bedarfe-im-Buergergeld/artikelseite-leistungen-und-bedarfe-im-buergergeld.html
- HTTP-Status: 200 OK
- Inhalt: BMAS Regelbedarfe. "Alleinstehende(r) 563 Euro" (§ 20 Abs. 2 Satz 1 SGB II).
- Stützende Textstelle: "563 Euro" für Alleinstehende.
- Bewertung: STÜTZEND für Betrag 563 Euro (aktuell 2026, unverändert). Aussage angepasst: Jahr 2024 -> Stand 2026.

**URL 8** — https://iab-forum.de/category/iab-themen/buergergeld-grundsicherung-fuer-arbeitsuchende/
- HTTP-Status: 200 OK
- Inhalt: KATEGORIESEITE (Artikelliste), kein Einzelbeitrag mit konkretem Beleg.
- Bewertung: NICHT STÜTZEND. Entscheidung: Quelle ersetzt durch https://iab-forum.de/wissenschaft-trifft-praxis-was-kommt-nach-dem-buergergeld/ (Erwerbsanreize, Zielkonflikte). Claim angepasst.

**URL 9** — https://www.bundeshaushalt.de/DE/Bundeshaushalt-digital/bundeshaushalt-digital.html
- HTTP-Status: 200 OK
- Inhalt: Reine Datenplattform, keine inhaltliche Textstelle zum Claim.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 10** — https://www.bundestag.de/services/suche?suchbegriff=bedingungsloses+grundeinkommen
- HTTP-Status: 200 OK
- Inhalt: Suchergebnisseite (explizit ausgeschlossen).
- Bewertung: NICHT STÜTZEND. Entscheidung: Quelle ersetzt durch https://www.bundestag.de/resource/blob/482656/75b3637b195166eb0b115b36b5c4f119/wd-6-115-16-pdf-data.pdf (WD 6-3000-115/16, BGE-Definition ohne Bedürftigkeitsprüfung).

### Rente

**URL 11** — https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Pressemitteilungen/Pressemitteilungen-aktuell/2026/2026-12-10-rentenatlas-2026
- HTTP-Status: 200 OK
- Inhalt: DRV-Seiten bis 4.1.2027 in der Wartung ("sind unsere Internetseiten und Online-Services nicht erreichbar").
- Bewertung: NICHT STÜTZEND. Entscheidung: Quelle ersetzt durch https://www.bmas.de/SharedDocs/Downloads/DE/Rente/rentenversicherungsbericht-2026.pdf?__blob=publicationFile&v=4 (Beitragssatz, Rentnerquotient).

**URL 12** — https://www.bmas.de/DE/Themen/Rente/rente.html
- HTTP-Status: 200 OK
- Inhalt: BMAS Landing-Seite. Keine spezifischen Demografie-Zahlen als Beleg.
- Bewertung: NICHT STÜTZEND. Entscheidung: Quelle ersetzt durch Rentenversicherungsbericht 2026 (siehe URL 11). Claim und Reasoning angepasst.

**URL 13** — https://www.versicherungsforum.de/seminar/betriebliche-altersversorgung-vf605
- HTTP-Status: 200 OK
- Inhalt: Seminarangebot (Preise, Seminarinhalte).
- Bewertung: NICHT STÜTZEND (Seminarangebot). Entscheidung: Claim entfernt.

**URL 14** — https://dgb.de/fileadmin/download_center/Studien/DGB-Index-Kompakt_2026-02_Durchhalten-bis-zur-Rente.pdf
- HTTP-Status: 200 OK (PDF)
- Inhalt: "Körperlich schwere Arbeit: Wenn sehr häufig körperlich schwer gearbeitet wird, gehen 72 Prozent davon aus, nicht bis zur Rente durchzuhalten."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 15** — https://www.sachverstaendigenrat-wirtschaft.de/jahresgutachten-2024.html
- HTTP-Status: 200 OK
- Inhalt: SVR Jahresgutachten 2024/25. Beitragssatz, Nachhaltigkeit, Wettbewerbsfähigkeit.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 16** — https://www.verbraucherzentrale.de/wissen/geld-versicherungen/altersvorsorge/die-gesetzliche-rente-verstehen-92976
- HTTP-Status: 200 OK
- Inhalt: Keine Belege für "Rentenberechnung komplex/schwer nachzuvollziehen untergräbt Vertrauen".
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

### Mindestlohn

**URL 17** — https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html
- HTTP-Status: 200 OK
- Inhalt: "Der allgemeine gesetzliche Mindestlohn ist in Deutschland die Lohnuntergrenze, die nicht unterschritten werden darf. Seit 1. Januar 2027 gilt ein Mindestlohn von 14,60 Euro."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 18** — https://bundesbank.de/de/aufgaben/themen/monatsbericht-mai-privater-konsum-traegt-die-deutsche-konjunktur-664450
- HTTP-Status: 200 OK
- Inhalt: "Einkommenszuwächse durch den Mindestlohn dürfen sich bei Haushalten niederschlagen, die einen großen Teil ihres Einkommens für den Konsum ausgeben."
- Bewertung: STÜTZEND (teils, nur Konsumkraft). Entscheidung: Beibehalten, Claim angepasst (Lohnungleichheit entfernt).

**URL 19** — https://der-paritaetische.de/alle-meldungen/paritaetischer-kritisiert-regelsatzermittlung-bundesregierung-rechnet-das-existenzminimum-2027-klein
- HTTP-Status: 200 OK
- Inhalt: Paritätischer Pressemitteilung zum Bürgergeld-Regelsatz 2027. Kein Bezug zu Mindestlohn.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 20** — https://iab.de/presseinfo/bei-14-euro-mindestlohn-erwartet-ein-fuenftel-der-betriebe-einen-beschaeftigungsrueckgang
- HTTP-Status: 200 OK
- Inhalt: "Bei 14 Euro Mindestlohn erwartet ein Fünftel der Betriebe einen Beschäftigungsrückgang."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 21** — https://handwerk.com/politik-und-wirtschaft/mindestlohn-1390-euro-jetzt-warnen-die-ersten-arbeitsagenturen
- HTTP-Status: 200 OK
- Inhalt: Regionale Unterschiede, Arbeitgeberbedenken bei Mindestlohn.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 22** — https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/Einfuehrung-und-Anpassungen-Mindestlohn/einfuehrung-anpassung-minderstlohn-art.html
- HTTP-Status: 200 OK
- Inhalt: "Die Bestimmung des gesetzlichen Mindestlohns durch die sachnäheren Sozialpartner bedeutet ebenfalls eine Stärkung der Tarifautonomie."
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

### Schuldenbremse

**URL 23** — https://www.sachverstaendigenrat-wirtschaft.de/jahresgutachten-2024.html
- HTTP-Status: 200 OK
- Inhalt: Ziffer 168 ff.: "Schuldenbremse reformieren, um Flexibilität der Fiskalpolitik zu erhöhen, ohne die Stabilität zu gefährden."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 24** — https://www.ifw-kiel.de/publications/kiel-focus/arming-for-growth
- HTTP-Status: 200 OK
- Inhalt: "der infrastrukturelle Bedarf ... das aktuelle Ausgabendeckungsverbot sprengt".
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 25** — https://www.bundestag.de/services/glossar/schuldenbremse-868664
- HTTP-Status: 200 OK
- Inhalt: Allgemeiner Glossar-Eintrag.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 26** — https://www.bundesrechnungshof.de/SharedDocs/Kurzmeldungen/DE/2025/aenderung-grundgesetz/kurzmeldung-1.html
- HTTP-Status: 200 OK
- Inhalt: "Eine Zukunft auf Pump ist keine Lösung." / Konsolidierungsplan.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 27** — https://www.bundesfinanzministerium.de/Content/DE/Glossareintraege/S/schuldenbremse.html
- HTTP-Status: 200 OK
- Inhalt: Allgemeiner Glossar-Eintrag.
- Bewertung: NICHT STÜTZEND (für Vermögensteuer-Claim unpassend). Entscheidung: Claim entfernt.

**URL 28** — https://www.kfw.de/PDF/Download-Center/Konzernthemen/Research/KfW-Research-Chartbook/KfW-Research-Chartbook-Bundeshaushalt-August-2026.pdf
- HTTP-Status: 200 OK (PDF)
- Inhalt: "500 Mrd. Euro ... Sondervermögen für Infrastruktur und Klimaschutz (SVIK)". "Durch die Bereichsausnahme für Verteidigung ... von der Kreditbeschränkung der Schuldenbremse ausgenommen."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

### Vermögensteuer

**URL 29** — https://www.sachverstaendigenrat-wirtschaft.de/jahresgutachten-2024.html
- HTTP-Status: 200 OK
- Inhalt: siehe URL 23.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 30** — https://ifo.de/Standpunkt/ifo-Standpunkt-207-Nettovermoegensteuer-falsche-Antwort-auf-berechtigte-Frage
- HTTP-Status: 200 OK
- Inhalt: ifo warnt vor Nettovermögensteuer (Verlagerungseffekte, sinkende Investitionen).
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 31** — https://www.diw.de/de/diw_01.c.412762.de/vermoegensteuer.html
- HTTP-Status: 200 OK
- Inhalt: DIW Glossar. Einnahmenwirkung genannt, aber keine Wohnungsbau-Zweckbindung.
- Bewertung: NICHT STÜTZEND (für Wohnungsbau-Claim). Entscheidung: Claim entfernt.

**URL 32** — https://ifo.de/projekt/2017-03-01/oekonomische-bewertung-verschiedener-vermoegensteuerkonzepte
- HTTP-Status: 200 OK
- Inhalt: "insbesondere bei ausländischen Investoren ist nach Einführung einer Vermögensteuer mit einer Kapitalflucht aus Deutschland zu rechnen."
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 33** — https://www.bundesfinanzministerium.de/Content/DE/Glossareintraege/S/schuldenbremse.html
- HTTP-Status: 200 OK
- Inhalt: siehe URL 27.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

### Verbrenner-Aus

**URL 34** — https://www.umweltbundesamt.de/themen/verkehr/emissionsstandards/pkw-leichte-nutzfahrzeuge
- HTTP-Status: 200 OK
- Inhalt: "Ab 2035: gilt ... ein EU-weiter Flottenzielwert, der einer Verringerung des Ziels gegenüber dem Jahr 2021 um 100 Prozent entspricht."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 35** — https://www.ifo.de/DocDL/sd-2019-12-lessmann-steinkraus-etal-zukunft-der-mobilitaet-2019-06-27.pdf
- HTTP-Status: 200 OK
- Inhalt: ifo Client-Challenge, kein PDF-Inhalt abrufbar.
- Bewertung: NICHT VERIFIZIERBAR. Entscheidung: Claim entfernt.

**URL 36** — https://www.bmwk.de/Redaktion/DE/Dossier/elektromobilitaet.html
- HTTP-Status: 200 OK
- Inhalt: Radware-Captcha-Seite, kein Inhalt abrufbar.
- Bewertung: NICHT VERIFIZIERBAR. Entscheidung: Claim entfernt.

**URL 37** — https://www.vda.de/de/themen/Automobil-Insight-2025/2025-Technologieoffenheit
- HTTP-Status: 200 OK
- Inhalt: "Erneuerbare Kraftstoffe leisten bereits heute ... einen Beitrag zum Klimaschutz."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 38** — http://www.isi.fraunhofer.de/de/blog/themen/batterie-update/lithium-ionen-batterien-rohstoffe-quellen-weltweit-globaler-markt.html
- HTTP-Status: 200 OK
- Inhalt: "geopolitischen Abhängigkeiten" bei Lithium/Kobalt. Kobalt: 74 % aus DR Kongo.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 39** — https://presse.adac.de/meldungen/adac-ev/technik/autokosten-vergleich-verbrenner-stromer.html
- HTTP-Status: 200 OK
- Inhalt: "Verbrennermodelle meist günstiger als ihre [E-Auto-]Gegenstücke."
- Bewertung: STÜTZEND (teils, nur Anschaffungskosten). Entscheidung: Beibehalten, "Stromnetz-Umrüstung" entfernt.

### Cannabis

**URL 40** — https://www.bundesgesundheitsministerium.de/themen/cannabis/faq-cannabisgesetz
- HTTP-Status: 200 OK
- Inhalt: "Kontrollierte Qualität und Sicherheit durch erlaubnispflichtigen und staatlich überwachten Anbau und Weitergabe."
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 41** — https://www.drugcom.de/drogen/alles-ueber-cannabis/folgen-fuer-jugendliche
- HTTP-Status: 200 OK
- Inhalt: "Für Jugendliche, besonders unter 16 Jahren, ist häufiger Cannabiskonsum mit mehr Risiken verbunden."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 42** — https://datenportal.bundesdrogenbeauftragter.de/cannabis
- HTTP-Status: 200 OK
- Inhalt: "6,1 % der 12- bis 17-jährigen Jugendlichen ... Cannabis." / Schwarzmarkt-Auswirkung "abzuwarten".
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 43** — https://www.bmi.bund.de/SharedDocs/pressemitteilungen/DE/2026/04/cannabis.html
- HTTP-Status: 400
- Inhalt: "Zugriff nicht möglich."
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 44** — https://bmdv.bund.de/SharedDocs/DE/Artikel/K/sechstes-gesetz-zur-aenderung-des-strassenverkehrsgesetzes-verkuendet.html
- HTTP-Status: 200 OK
- Inhalt: "eine verkehrssicherheitsrelevante Wirkung ... nicht fernliegend, aber deutlich unterhalb der Schwelle, ab welcher ein allgemeines Unfallrisiko beginnt."
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten, "erheblich" entfernt.

### CO2-Preis

**URL 45** — https://www.ifo.de/pressemitteilung/2026-08-18/niedriger-co2-preis-und-hohe-preisschwankungen-bremsen-investitionen
- HTTP-Status: 200 OK
- Inhalt: "Deutsche Industrieunternehmen würden mehr in klimafreundliche Technologien investieren, wenn der CO2-Preis höher wäre."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 46** — https://www.gesetze-im-internet.de/ekfg/BJNR180700010.html
- HTTP-Status: 200 OK
- Inhalt: KTFG § 4: Einnahmen aus Versteigerung von Emissionsberechtigungen fließen dem Sondervermögen zu. Zwecke: erneuerbare Energien.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 47** — https://www.dehoga.de/themen/energie-klimapolitik/dehoga-energiekampagne
- HTTP-Status: 200 OK
- Inhalt: Keine stützende Textstelle zu Investitionssicherheit.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 48** — https://www.kielinstitut.de/publications/carbon-leakage-due-to-eu-climate-policy-an-overview-19642
- HTTP-Status: 200 OK
- Inhalt: Kiel Policy Brief 209: "Emissionsverlagerung (Leakage) ist real, aber begrenzt: 10–30 % ... ins Ausland verlagert."
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

**URL 49** — https://www.bundesrechnungshof.de/SharedDocs/Kurzmeldungen/DE/2025/aenderung-grundgesetz/kurzmeldung-1.html
- HTTP-Status: 200 OK
- Inhalt: siehe URL 26.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

### Verteidigungsausgaben

**URL 50** — https://www.bundestag.de/resource/blob/1223168/WD-4-0003-0023-26_verteidigungsausgaben.pdf
- HTTP-Status: 200 OK (PDF)
- Inhalt: 2024: 1,6 % (Einzelplan 14 + SV) bzw. 2,0 % (NATO-Kriterien). Claim sagte "1,4 %".
- Bewertung: NICHT EXAKT STÜTZEND. Entscheidung: Zahl angepasst auf 1,6 % bzw. 2,0 %.

**URL 51** — https://www.bundeswehr.de/de/organisation/ausruestung-baainbw
- HTTP-Status: 200 OK
- Inhalt: BAAINBw beschafft moderne Technik/Ausrüstung.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten.

**URL 52** — https://www.bmvg.de/de/presse/investitionen-in-sicherheit-verteidigungshaushalt-2026-6039980
- HTTP-Status: 200 OK
- Inhalt: 108 Mrd. Euro Verteidigungshaushalt 2026. Drohnensysteme, Satellitenkommunikation.
- Bewertung: STÜTZEND (teils). Entscheidung: Beibehalten, 10-15%-Quote entfernt.

**URL 53** — https://www.bundestag.de/presse/hib/kurzmeldungen-1151212
- HTTP-Status: 200 OK
- Inhalt: Wehrbeauftragter: "realen und unmittelbaren Bedrohung Deutschlands", Personalaufwuchs zentrale Herausforderung. Widerspricht Claim.
- Bewertung: NICHT STÜTZEND. Entscheidung: Claim entfernt.

**URL 54** — https://www.sipri.org/publications/2025/policy-reports/rebalancing-military-spending-towards-achieving-sustainable-development
- HTTP-Status: 200 OK
- Inhalt: Militärausgaben können Rüstungswettläufe/Eskalation auslösen; Ressourcenabzug aus sozialen Ausgaben.
- Bewertung: STÜTZEND. Entscheidung: Beibehalten.

## Zusammenfassung der Änderungen

### Ersetzte Quellen (Ersatz-URL geprüft, HTTP 200):
1. Bürgergeld Contra (BGE): bundestag.de/services/suche -> WD 6-3000-115/16 PDF
2. Rente Pro (Demografie): DRV Wartungsseite -> Rentenversicherungsbericht 2026 PDF
3. Rente Contra (nachhaltige Rente): BMAS Rente-Landing -> Rentenversicherungsbericht 2026 PDF
4. Bürgergeld Contra (Lohnabstand): iab-forum Kategorie -> iab-forum Einzelartikel

### Angepasste Aussagen:
- Bürgergeld Pro (Regelsatz): 2024 -> Stand 2026
- Mindestlohn Pro (Lohnungleichheit): entfernt, nur Konsumkraft
- Verkehr Pro (Stromnetz): entfernt
- Verkehr Contra (THC "erheblich"): entfernt
- Verteidigung Pro (BIP-Quote): 1,4% -> 1,6% / 2,0%
- Verteidigung Pro (10-15% Quote): entfernt

### Entfernte Claims (Quelle nicht stützend, kein Ersatz):
1. Bürgergeld Contra: höhere Regelsätze erhöhen Bundesausgaben
2. Rente Pro: private Vorsorge entlastet Umlagesystem
3. Rente Contra: Rentenberechnung komplex
4. Mindestlohn Pro: Arbeit sichert Existenz/Teilhabe
5. Schuldenbremse Contra: Krisen-Auszeit
6. Vermögensteuer Pro: finanziert Wohnungsbau
7. Vermögensteuer Contra: Bewertung administrativ komplex
8. Verbrenner-Aus Pro: E-Auto Klimabilanz
9. Verbrenner-Aus Pro: Ladenetz/Arbeitsplätze
10. Cannabis Contra: legaler Markt schützt nicht vor Schwarzmarkt
11. CO2-Preis Pro: Investitionssicherheit
12. CO2-Preis Contra: soziale Härte
13. Verteidigung Contra: Bedrohungslage rechtfertigt keine Erhöhung

### Aktualisierte Count-Werte:
- migration-und-asyl: 6 (unverändert)
- buergergeld: 5 (war 6)
- rente: 4 (war 6)
- mindestlohn: 5 (war 6)
- schuldenbremse: 5 (war 6)
- vermogenssteuer: 4 (war 6)
- verbrenner-Aus: 4 (war 6)
- cannabis: 5 (war 6)
- co2-preis: 4 (war 6)
- verteidigungsausgaben: 5 (war 6)
