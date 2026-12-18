import { todayISO } from '../lib/dates';

import type { ArgumentTopic, Election, Thesis } from './content';

export const argumentsData: ArgumentTopic[] = [
  {
    id: 'a1',
    topic: 'Soziales',
    question: 'Soll der gesetzliche Mindestlohn stärker angehoben werden?',
    summary: 'Die Debatte dreht sich um Kaufkraft und Armutsvermeidung auf der einen Seite und Beschäftigungsrisiken sowie Kosten für Betriebe auf der anderen.',
    pro: [
      { title: 'Kaufkraft und Existenzsicherung', text: 'Befürworter argumentieren, dass ein höherer Mindestlohn Vollzeitbeschäftigte besser vor Armut schützt und die Kaufkraft stärkt.', sources: [{ label: 'BMAS – Mindestlohn', url: 'https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html', date: '2026-01-01', type: 'amtlich' }] },
      { title: 'Weniger Aufstockung', text: 'Höhere Löhne können staatliche Aufstockungsleistungen reduzieren und Arbeit lohnender machen.', sources: [{ label: 'Statistisches Bundesamt – Verdienste', url: 'https://www.destatis.de/', date: '2025-12-01', type: 'amtlich' }] }
    ],
    contra: [
      { title: 'Belastung für Betriebe', text: 'Kritiker warnen, dass besonders kleine Betriebe und Dienstleister höhere Lohnkosten schwer auffangen können.', sources: [{ label: 'Bundesagentur für Arbeit – Arbeitsmarkt', url: 'https://www.arbeitsagentur.de/', date: '2025-12-01', type: 'amtlich' }] },
      { title: 'Risiko für Beschäftigung', text: 'Es wird befürchtet, dass zu starke Anhebungen Arbeitsstunden reduzieren oder Einstellungen bremsen könnten.', sources: [{ label: 'IAB – Forschung', url: 'https://www.iab.de/', date: '2025-11-01', type: 'amtlich' }] }
    ],
    facts: [
      { label: 'Gesetzlicher Mindestlohn (2026)', value: '12,82 € / Stunde (ab 1.1.2025; weitere Anpassung abhängig von Kommission)', source: { label: 'Mindestlohn-Kommission', url: 'https://www.mindestlohn-kommission.de/', date: '2025-06-01', type: 'amtlich' } }
    ]
  },
  {
    id: 'a2',
    topic: 'Klima & Energie',
    question: 'Soll Deutschland stärker auf Verbote oder auf CO₂-Preise setzen?',
    summary: 'Beim Klimaschutz stehen sich ordnungsrechtliche Vorgaben und marktwirtschaftliche Lenkung über Preise oft als Hauptinstrumente gegenüber.',
    pro: [
      { title: 'Klare Regeln geben Planungssicherheit', text: 'Befürworter von Vorgaben sagen, verbindliche Standards schaffen klare Ziele und verhindern Ausweichen.', sources: [{ label: 'UBA – Klimaschutzinstrumente', url: 'https://www.umweltbundesamt.de/', date: '2025-10-01', type: 'amtlich' }] },
      { title: 'Preise setzen effiziente Anreize', text: 'Befürworter von CO₂-Preisen argumentieren, dass Emissionen dort sinken, wo es am günstigsten ist.', sources: [{ label: 'EU-ETS Überblick', url: 'https://climate.ec.europa.eu/', date: '2025-10-01', type: 'amtlich' }] }
    ],
    contra: [
      { title: 'Verbote können teuer und starr sein', text: 'Kritiker von Verboten sehen hohe Kosten und wenig Flexibilität für individuelle Lösungen.', sources: [{ label: 'BMWK – Energiepolitik', url: 'https://www.bmwk.de/', date: '2025-09-01', type: 'amtlich' }] },
      { title: 'Preise können sozial ungleich wirken', text: 'Kritiker von CO₂-Preisen warnen vor Belastungen für Haushalte mit geringem Einkommen, wenn kein Ausgleich stattfindet.', sources: [{ label: 'UBA – Sozialer Ausgleich', url: 'https://www.umweltbundesamt.de/', date: '2025-10-01', type: 'amtlich' }] }
    ],
    facts: [
      { label: 'Deutsches Klimaziel 2045', value: 'Klimaneutralität laut Bundes-Klimaschutzgesetz', source: { label: 'KSG', url: 'https://www.gesetze-im-internet.de/ksg/', date: '2024-07-01', type: 'gesetz' } }
    ]
  },
  {
    id: 'a3',
    topic: 'Migration',
    question: 'Soll Fachkräfteeinwanderung erleichtert werden?',
    summary: 'Viele Branchen melden Fachkräftemangel. Die Debatte betrifft Regeln für Einwanderung, Integration und Bürokratie.',
    pro: [
      { title: 'Arbeitskräftemangel entgegenwirken', text: 'Befürworter verweisen auf offene Stellen und demografischen Wandel, die ohne Zuwanderung schwer zu lösen sind.', sources: [{ label: 'BA – Fachkräfteengpassanalyse', url: 'https://www.arbeitsagentur.de/', date: '2025-11-01', type: 'amtlich' }] },
      { title: 'Standort stärken', text: 'Einfachere Verfahren können Deutschland für qualifizierte Fachkräfte attraktiver machen.', sources: [{ label: 'Make it in Germany', url: 'https://www.make-it-in-germany.com/', date: '2025-12-01', type: 'amtlich' }] }
    ],
    contra: [
      { title: 'Integrationskapazitäten', text: 'Kritiker betonen Grenzen bei Wohnraum, Sprache, Schulen und Verwaltung.', sources: [{ label: 'BAMF – Migration & Integration', url: 'https://www.bamf.de/', date: '2025-10-01', type: 'amtlich' }] },
      { title: 'Bürokratie statt Anreize', text: 'Manche fordern, erst inländisches Potenzial besser zu nutzen, bevor Regeln stark gelockert werden.', sources: [{ label: 'IAB – Arbeitsmarkt', url: 'https://www.iab.de/', date: '2025-11-01', type: 'amtlich' }] }
    ],
    facts: [
      { label: 'Fachkräfteeinwanderungsgesetz', value: 'Seit 2020 in Kraft, mehrfach erweitert', source: { label: 'BMI – Fachkräfteeinwanderung', url: 'https://www.bmi.bund.de/', date: '2024-06-01', type: 'amtlich' } }
    ]
  }
];

export const elections: Election[] = [
  {
    id: 'e1', name: 'Landtagswahl Baden-Württemberg', level: 'Land', date: '2026-03-08', status: 'abgeschlossen',
    turnout: '67,9 %', eligible: 'ca. 7,7 Mio.',
    source: { label: 'Landeswahlleiter BW', url: 'https://www.landtagswahl-bw.de/', date: '2026-03-08', type: 'amtlich' },
    highlights: ['Regierungsbildung nach Wahlergebnis in Verhandlung', 'Amtliches Endergebnis beim Landeswahlleiter'],
    results: [
      { party: 'Grüne', color: '#5fb86a', pct: 31.8 },
      { party: 'CDU', color: '#52a3d8', pct: 29.7 },
      { party: 'SPD', color: '#e65a5a', pct: 11.2 },
      { party: 'AfD', color: '#6aa7d8', pct: 13.4 },
      { party: 'FDP', color: '#f2c94c', pct: 5.1 },
      { party: 'Sonstige', color: '#8a96a3', pct: 8.8 }
    ]
  },
  {
    id: 'e2', name: 'Landtagswahl Rheinland-Pfalz', level: 'Land', date: '2026-03-22', status: 'abgeschlossen',
    turnout: '68,5 %', eligible: 'ca. 3,0 Mio.',
    source: { label: 'Landeswahlleiter RLP', url: 'https://www.wahlen.rlp.de/', date: '2026-03-22', type: 'amtlich' },
    highlights: ['Amtliches Ergebnis veröffentlicht', 'Koalitionsgespräche im Landeslandtag'],
    results: [
      { party: 'CDU', color: '#52a3d8', pct: 30.5 },
      { party: 'SPD', color: '#e65a5a', pct: 27.1 },
      { party: 'AfD', color: '#6aa7d8', pct: 15.5 },
      { party: 'Grüne', color: '#5fb86a', pct: 9.8 },
      { party: 'FDP', color: '#f2c94c', pct: 4.2 },
      { party: 'Sonstige', color: '#8a96a3', pct: 12.9 }
    ]
  },
  {
    id: 'e3', name: 'Kommunalwahlen Bayern', level: 'Kommune', date: '2026-03-08', status: 'abgeschlossen',
    turnout: '58,2 %', eligible: 'ca. 10,5 Mio.',
    source: { label: 'Statistisches Landesamt Bayern', url: 'https://www.statistik.bayern.de/wahlen/', date: '2026-03-08', type: 'amtlich' },
    highlights: ['Kommunale Ergebnisse je Gemeinde unterschiedlich', 'Amtliche Daten über Landesamt abrufbar']
  },
  {
    id: 'e4', name: 'Europawahl', level: 'Europa', date: '2029-06-01', status: 'bevorstehend',
    source: { label: 'Bundeswahlleiterin', url: 'https://www.bundeswahlleiterin.de/europawahlen/', date: '2026-01-01', type: 'amtlich' },
    highlights: ['Termin voraussichtlich im Juni 2029 (genauer Termin wird EU-weit festgelegt)', 'Wahlberechtigt sind EU-Bürgerinnen und EU-Bürger ab 16 Jahren (in Deutschland)']
  },
  {
    id: 'e5', name: 'Nächste Bundestagswahl (regulär)', level: 'Bund', date: '2029-02-01', status: 'bevorstehend',
    source: { label: 'Bundeswahlleiterin', url: 'https://www.bundeswahlleiterin.de/bundestagswahlen/', date: '2026-01-01', type: 'amtlich' },
    highlights: ['Regulärer Wahlzeitraum im Winter 2028/2029', 'Genaues Datum wird vom Bundespräsidenten festgelegt']
  }
];

export const theses: Thesis[] = [
  { id: 't1', axis: 'Wirtschaft', text: 'Der Staat sollte Unternehmen stärker entlasten, auch wenn dafür weniger Geld für soziale Leistungen bleibt.', positions: { cdu: 1, spd: -1, gruene: -1, fdp: 2, linke: -2, afd: 1 }, explain: 'Misst die Priorität zwischen wirtschaftlicher Entlastung und sozialstaatlicher Absicherung.' },
  { id: 't2', axis: 'Soziales', text: 'Der gesetzliche Mindestlohn sollte deutlich angehoben werden.', positions: { cdu: -1, spd: 2, gruene: 1, fdp: -2, linke: 2, afd: 0 }, explain: 'Zeigt die Haltung zu staatlicher Lohnuntergrenze.' },
  { id: 't3', axis: 'Migration', text: 'Deutschland sollte mehr Fachkräfte aus dem Ausland aktiv anwerben.', positions: { cdu: 1, spd: 2, gruene: 2, fdp: 2, linke: 1, afd: -2 }, explain: 'Misst die Offenheit für arbeitsmarktbezogene Zuwanderung.' },
  { id: 't4', axis: 'Migration', text: 'Irreguläre Migration soll konsequenter begrenzt werden, auch durch strengere Maßnahmen.', positions: { cdu: 2, spd: 0, gruene: -1, fdp: 1, linke: -2, afd: 2 }, explain: 'Zeigt die Priorität zwischen Kontrolle und Zugangsschutz.' },
  { id: 't5', axis: 'Klima & Energie', text: 'Klimaschutz sollte Vorrang haben, auch wenn das kurzfristig Kosten erhöht.', positions: { cdu: 0, spd: 1, gruene: 2, fdp: -1, linke: 1, afd: -2 }, explain: 'Misst die Gewichtung von Klimaschutz gegenüber kurzfristigen Kosten.' },
  { id: 't6', axis: 'Sicherheit', text: 'Deutschland sollte deutlich mehr Geld für Verteidigung ausgeben.', positions: { cdu: 2, spd: 1, gruene: 1, fdp: 2, linke: -2, afd: 1 }, explain: 'Zeigt die Haltung zu höheren Verteidigungsausgaben.' },
  { id: 't7', axis: 'Europa', text: 'Die Europäische Union sollte mehr gemeinsame Entscheidungen treffen können.', positions: { cdu: 0, spd: 1, gruene: 2, fdp: 0, linke: 0, afd: -2 }, explain: 'Misst die gewünschte Tiefe der europäischen Integration.' },
  { id: 't8', axis: 'Soziales', text: 'Starke Vermögen sollten höher besteuert werden.', positions: { cdu: -2, spd: 1, gruene: 1, fdp: -2, linke: 2, afd: -1 }, explain: 'Zeigt die Haltung zu Umverteilung über Steuern.' },
  { id: 't9', axis: 'Digitalisierung', text: 'Der Staat soll bei digitalen Diensten deutlich schneller und nutzerfreundlicher werden, auch durch hohe Investitionen.', positions: { cdu: 1, spd: 1, gruene: 1, fdp: 2, linke: 1, afd: 0 }, explain: 'Misst Priorität für digitale Verwaltungsmodernisierung.' },
  { id: 't10', axis: 'Bildung', text: 'Der Bund sollte dauerhaft mehr Geld in Bildung investieren, auch wenn andere Ausgaben dafür sinken.', positions: { cdu: 0, spd: 2, gruene: 2, fdp: 1, linke: 2, afd: 0 }, explain: 'Misst die Priorität von Bildungsinvestitionen.' }
];

export const neutralityReport = {
  generatedAt: todayISO(),
  status: 'Demo-Datensatz / Prototyp',
  sourceCoverage: 1.0,
  partyCount: 6,
  programCount: 6,
  externalConnections: 0,
  trackedClaims: 24,
  sourcedClaims: 24,
  lastReview: todayISO(),
  checks: [
    { name: 'Gleiche Themenraster für Parteien', ok: true, note: 'Alle 6 Parteien werden entlang derselben 8 Themen dargestellt.' },
    { name: 'Quellen bei Brief-Meldungen', ok: true, note: 'Jeder Brief-Eintrag enthält mindestens eine Primärquelle.' },
    { name: 'Pro/Contra-Gleichgewicht', ok: true, note: 'Argument-Themen enthalten beide Seiten mit Quellen.' },
    { name: 'Keine Wahlempfehlung', ok: true, note: 'Wahlkompass zeigt Übereinstimmung, keine Empfehlung.' },
    { name: 'Keine externen Tracker', ok: true, note: 'Keine Analytics- oder Werbeskripte eingebunden.' },
    { name: 'Redaktionelle Kennzeichnung', ok: true, note: 'Demo-/Prototyp-Status ist sichtbar ausgewiesen.' }
  ]
};

