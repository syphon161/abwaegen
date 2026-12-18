import { daysAgoISO } from '../lib/dates';

export type Source = { label: string; url: string; date: string; type: 'amtlich' | 'partei' | 'medium' | 'gesetz' };

export type BriefItem = {
  id: string;
  topic: 'Innenpolitik' | 'Wirtschaft' | 'Europa' | 'Klima' | 'Soziales' | 'Sicherheit';
  title: string;
  summary: string;
  context: string;
  whatChanged: string;
  whyItMatters: string;
  sources: Source[];
  date: string;
  readMin: number;
};

export type Party = {
  id: string;
  name: string;
  short: string;
  color: string;
  description: string;
  founded: number;
  orientation: string;
  programUrl: string;
  programTitle: string;
  programDate: string;
  positions: Record<string, { stance: string; summary: string; quote?: string }>;
};

export type ArgumentTopic = {
  id: string;
  topic: string;
  question: string;
  summary: string;
  pro: { title: string; text: string; sources: Source[] }[];
  contra: { title: string; text: string; sources: Source[] }[];
  facts: { label: string; value: string; source: Source }[];
};

export type Election = {
  id: string;
  name: string;
  level: 'Bund' | 'Land' | 'Europa' | 'Kommune';
  date: string;
  status: 'bevorstehend' | 'abgeschlossen';
  turnout?: string;
  eligible?: string;
  source: Source;
  highlights: string[];
  results?: { party: string; color: string; pct: number }[];
};

export type Thesis = {
  id: string;
  axis: string;
  text: string;
  positions: Record<string, -2 | -1 | 0 | 1 | 2>; // -2 stark dagegen, 2 stark dafür
  explain: string;
};

export const TOPICS = ['Wirtschaft', 'Migration', 'Klima & Energie', 'Soziales', 'Sicherheit', 'Europa', 'Digitalisierung', 'Bildung'] as const;
export type Topic = typeof TOPICS[number];

export const briefs: BriefItem[] = [
  {
    id: 'b1',
    topic: 'Wirtschaft',
    title: 'Mindestlohn-Kommission legt neue Empfehlung vor',
    summary: 'Die unabhängige Mindestlohn-Kommission hat eine stufenweise Anhebung vorgeschlagen. Regierung und Opposition bewerten den Vorschlag unterschiedlich.',
    context: 'Die Mindestlohnkommission besteht aus Arbeitgeber- und Arbeitnehmervertretern und gibt regelmäßig Empfehlungen zur Anpassung der Lohnuntergrenze.',
    whatChanged: 'Ein neuer Anpassungsvorschlag liegt vor; die Bundesregierung muss über die Umsetzung entscheiden.',
    whyItMatters: 'Der Mindestlohn betrifft direkt Millionen Beschäftigte und ist ein zentraler Streitpunkt in der Wirtschafts- und Sozialpolitik.',
    date: daysAgoISO(0),
    readMin: 3,
    sources: [
      { label: 'Mindestlohn-Kommission – Mitteilung', url: 'https://www.mindestlohn-kommission.de/', date: daysAgoISO(0), type: 'amtlich' },
      { label: 'BMAS – Mindestlohn', url: 'https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html', date: daysAgoISO(0), type: 'amtlich' }
    ]
  },
  {
    id: 'b2',
    topic: 'Europa',
    title: 'EU-Parlament verabschiedet neue Regeln für Lieferketten',
    summary: 'Das Europäische Parlament hat über überarbeitete Sorgfaltspflichten für Unternehmen abgestimmt. Die Umsetzung in nationales Recht steht noch aus.',
    context: 'Lieferkettenregeln sollen sicherstellen, dass Unternehmen Menschenrechte und Umweltstandards bei Zulieferern prüfen.',
    whatChanged: 'Die EU-Ebene hat einen gemeinsamen Rahmen beschlossen; nationale Gesetze müssen angepasst werden.',
    whyItMatters: 'Die Regeln beeinflussen Kosten, Wettbewerb und den Schutz von Arbeitnehmern und Umwelt entlang globaler Lieferketten.',
    date: daysAgoISO(1),
    readMin: 4,
    sources: [
      { label: 'Europäisches Parlament – Pressemitteilung', url: 'https://www.europarl.europa.eu/news/de', date: daysAgoISO(1), type: 'amtlich' },
      { label: 'EU-Kommission – Lieferketten', url: 'https://commission.europa.eu/', date: daysAgoISO(1), type: 'amtlich' }
    ]
  },
  {
    id: 'b3',
    topic: 'Klima',
    title: 'Bundesnetzagentur veröffentlicht aktuelle Zahlen zum Netzausbau',
    summary: 'Neue Quartalszahlen zeigen Fortschritt beim Ausbau der Stromnetze, aber weiterhin Verzögerungen bei einzelnen Großprojekten.',
    context: 'Der Netzausbau gilt als Voraussetzung für den Transport von erneuerbarem Strom aus Nord- und Ostdeutschland in den Süden.',
    whatChanged: 'Aktualisierte Projektdaten und Zeitpläne wurden veröffentlicht.',
    whyItMatters: 'Ohne ausreichende Netze steigen Kosten, und erneuerbare Energie kann nicht vollständig genutzt werden.',
    date: daysAgoISO(2),
    readMin: 3,
    sources: [
      { label: 'Bundesnetzagentur – Quartalsbericht', url: 'https://www.netzausbau.de/', date: daysAgoISO(2), type: 'amtlich' }
    ]
  },
  {
    id: 'b4',
    topic: 'Innenpolitik',
    title: 'Bundestag debattiert über Digitalisierung der Verwaltung',
    summary: 'Im Bundestag wurde über den Stand des Onlinezugangsgesetzes beraten. Vertreter mehrerer Fraktionen forderten schnellere Umsetzung.',
    context: 'Das Onlinezugangsgesetz verpflichtet Bund und Länder, Verwaltungsleistungen digital anzubieten.',
    whatChanged: 'Eine aktuelle Sachstandsdebatte hat den Umsetzungsdruck erhöht; konkrete Beschlüsse stehen aus.',
    whyItMatters: 'Digitale Verwaltung spart Zeit für Bürger und Unternehmen und gilt als Standortfaktor.',
    date: daysAgoISO(3),
    readMin: 3,
    sources: [
      { label: 'Deutscher Bundestag – Plenarsitzung', url: 'https://www.bundestag.de/', date: daysAgoISO(3), type: 'amtlich' }
    ]
  },
  {
    id: 'b5',
    topic: 'Soziales',
    title: 'Bericht zur Lage der Pflegeversicherung vorgelegt',
    summary: 'Ein neuer Bericht zeigt steigende Ausgaben und diskutiert mögliche Reformoptionen. Konkrete Maßnahmen sind noch offen.',
    context: 'Die Pflegeversicherung finanziert Pflegeleistungen und steht durch Alterung der Gesellschaft unter Druck.',
    whatChanged: 'Neue Zahlen und Szenarien liegen der Öffentlichkeit vor.',
    whyItMatters: 'Finanzierung der Pflege betrifft Beitragszahler, Pflegebedürftige und Angehörige unmittelbar.',
    date: daysAgoISO(4),
    readMin: 4,
    sources: [
      { label: 'BMG – Pflegeversicherung', url: 'https://www.bundesgesundheitsministerium.de/themen/pflege.html', date: daysAgoISO(4), type: 'amtlich' }
    ]
  },
  {
    id: 'b6',
    topic: 'Sicherheit',
    title: 'Länder beraten über gemeinsame Standards für Katastrophenschutz',
    summary: 'Die Innenminister der Länder haben über bessere Koordination im Katastrophenschutz gesprochen. Ein gemeinsames Konzept soll folgen.',
    context: 'Hochwasser, Extremwetter und andere Krisen haben gezeigt, dass Einsatzstrukturen schnell zusammenarbeiten müssen.',
    whatChanged: 'Politische Verständigung auf weitere Abstimmung; noch kein bindender Beschluss.',
    whyItMatters: 'Gut koordinierter Katastrophenschutz kann im Ernstfall Leben schützen und Schäden begrenzen.',
    date: daysAgoISO(5),
    readMin: 2,
    sources: [
      { label: 'BMI – Bevölkerungsschutz', url: 'https://www.bmi.bund.de/DE/themen/bevoelkerungsschutz/bevoelkerungsschutz-node.html', date: daysAgoISO(5), type: 'amtlich' }
    ]
  }
];

export const parties: Party[] = [
  {
    id: 'cdu', name: 'Christlich Demokratische Union Deutschlands', short: 'CDU/CSU', color: '#52a3d8',
    description: 'Christdemokratische Volkspartei. Setzt auf soziale Marktwirtschaft, innere Sicherheit und europäische Integration.',
    founded: 1945, orientation: 'Mitte-rechts / Christdemokratisch', programUrl: 'https://www.cdu.de/grundsatzprogramm', programTitle: 'Grundsatzprogramm', programDate: '2024',
    positions: {
      'Wirtschaft': { stance: 'Angebotsorientiert', summary: 'Steuersenkungen für Unternehmen, Bürokratieabbau, Stärkung des Standorts Deutschland.', quote: 'Wir entlasten die Mitte und stärken die Leistungsträger.' },
      'Migration': { stance: 'Restriktiver', summary: 'Stärkere Steuerung und Begrenzung irregulärer Migration, schnellere Verfahren.', quote: 'Humanität und Ordnung gehören zusammen.' },
      'Klima & Energie': { stance: 'Technologieoffen', summary: 'Klimaschutz mit Marktwirtschaft, Technologieoffenheit, Ausbau erneuerbarer Energien und Netze.', quote: 'Klimaschutz ja, aber technologieoffen und wirtschaftsverträglich.' },
      'Soziales': { stance: 'Leistung und Absicherung', summary: 'Fokus auf Eigenverantwortung, Aktivierung und sichere Grundabsicherung.', quote: 'Fördern und Fordern bleibt der Maßstab.' },
      'Sicherheit': { stance: 'Stärkerer Staat', summary: 'Mehr Befugnisse für Sicherheitsbehörden, höhere Verteidigungsausgaben.', quote: 'Sicherheit ist die Grundlage von Freiheit.' },
      'Europa': { stance: 'Pro-europäisch', summary: 'Starkes Europa, aber gegen EU-Zentralismus; Subsidiarität betonen.', quote: 'Europa muss großer in den großen und kleiner in den kleinen Fragen werden.' },
      'Digitalisierung': { stance: 'Modernisierung', summary: 'Digitale Verwaltung, Ausbau digitaler Infrastruktur, Förderung von Innovationen.', quote: 'Der Staat muss digital einfach werden.' },
      'Bildung': { stance: 'Leistungsorientiert', summary: 'Bessere Grundbildung, frühere Förderung, stärkere Vergleichbarkeit.', quote: 'Bildung ist der entscheidende Aufstiegsfaktor.' }
    }
  },
  {
    id: 'spd', name: 'Sozialdemokratische Partei Deutschlands', short: 'SPD', color: '#e65a5a',
    description: 'Sozialdemokratische Volkspartei. Fokus auf soziale Gerechtigkeit, gute Arbeit und demokratische Teilhabe.',
    founded: 1863, orientation: 'Mitte-links / Sozialdemokratisch', programUrl: 'https://www.spd.de/grundsatzprogramm', programTitle: 'Grundsatzprogramm', programDate: '2023',
    positions: {
      'Wirtschaft': { stance: 'Sozial-ökologisch', summary: 'Investitionen in Infrastruktur, faire Löhne, Industriepolitik und gute Arbeit.', quote: 'Wohlstand entsteht durch gute Arbeit und faire Bedingungen.' },
      'Migration': { stance: 'Ordnung und Integration', summary: 'Klare Regeln, schnellere Integration, Fachkräfteeinwanderung erleichtern.', quote: 'Wir brauchen Ordnung in der Migration und Chancen durch Integration.' },
      'Klima & Energie': { stance: 'Ambitioniert', summary: 'Ausbau erneuerbarer Energien, sozial abgefederter Umbau, bezahlbare Energie.', quote: 'Klimaschutz muss sozial gerecht sein.' },
      'Soziales': { stance: 'Ausbau', summary: 'Starker Sozialstaat, stabile Rente, bezahlbares Wohnen, gute Pflege.', quote: 'Der Sozialstaat ist das Versprechen der Demokratie.' },
      'Sicherheit': { stance: 'Rechtsstaatlich', summary: 'Gut ausgestattete Polizei, Prävention, Rechtsstaatlichkeit wahren.', quote: 'Sicherheit braucht starke, rechtsstaatliche Institutionen.' },
      'Europa': { stance: 'Pro-europäisch', summary: 'Vertieftes soziales Europa, gemeinsame Investitionen, Demokratie stärken.', quote: 'Europa ist unsere friedenspolitische Lebensversicherung.' },
      'Digitalisierung': { stance: 'Gemeinwohlorientiert', summary: 'Digitale Souveränität, digitale Verwaltung, faire Regeln für Plattformen.', quote: 'Digitalisierung muss den Menschen dienen.' },
      'Bildung': { stance: 'Chancengerecht', summary: 'Mehr Investitionen in Kitas und Schulen, gebührenfreie Bildung.', quote: 'Der Bildungsweg darf nicht vom Geldbeutel abhängen.' }
    }
  },
  {
    id: 'gruene', name: 'Bündnis 90/Die Grünen', short: 'Grüne', color: '#5fb86a',
    description: 'Ökologisch-progressive Partei. Fokus auf Klimaschutz, Menschenrechte und nachhaltige Wirtschaft.',
    founded: 1980, orientation: 'Mitte-links / Grün-progressiv', programUrl: 'https://www.gruene.de/grundsatzprogramm', programTitle: 'Grundsatzprogramm', programDate: '2020',
    positions: {
      'Wirtschaft': { stance: 'Nachhaltig', summary: 'Klimaneutrale Wirtschaft, Investitionen in Zukunftstechnologien, faire Wettbewerbsregeln.', quote: 'Ökologie und Wirtschaft gehören zusammen.' },
      'Migration': { stance: 'Humanitär & geordnet', summary: 'Faire Asylverfahren, legale Wege, Integration stärken, Menschenrechte achten.', quote: 'Humanität und Ordnung sind kein Gegensatz.' },
      'Klima & Energie': { stance: 'Sehr ambitioniert', summary: 'Schneller Ausbau erneuerbarer Energien, konsequenter Klimaschutz, Energiesparen.', quote: 'Klimaschutz ist die Aufgabe unserer Zeit.' },
      'Soziales': { stance: 'Inklusiv', summary: 'Gezielte Unterstützung, Kindergrundsicherung, Armutsbekämpfung.', quote: 'Eine Gesellschaft ist stark, wenn alle teilhaben können.' },
      'Sicherheit': { stance: 'Integriert', summary: 'Sicherheit umfasst Verteidigung, Zivilschutz, Cyber- und Klimasicherheit.', quote: 'Sicherheitspolitik muss vernetzt gedacht werden.' },
      'Europa': { stance: 'Föderal-pro-europäisch', summary: 'Stärkeres, handlungsfähigeres und demokratischeres Europa.', quote: 'Wir wollen ein Europa, das gemeinsam handelt.' },
      'Digitalisierung': { stance: 'Rechtebasiert', summary: 'Datenschutz, digitale Grundrechte, offene Standards, starke Infrastruktur.', quote: 'Digitalisierung braucht Grundrechte im Mittelpunkt.' },
      'Bildung': { stance: 'Investiv', summary: 'Mehr Geld für Schulen, individuelle Förderung, digitale Bildung.', quote: 'Jedes Kind verdient die Chance auf gute Bildung.' }
    }
  },
  {
    id: 'fdp', name: 'Freie Demokratische Partei', short: 'FDP', color: '#f2c94c',
    description: 'Liberale Partei. Fokus auf Bürgerrechte, Marktwirtschaft und staatliche Zurückhaltung.',
    founded: 1948, orientation: 'Liberal / Mitte-rechts', programUrl: 'https://www.fdp.de/grundsatzprogramm', programTitle: 'Grundsatzprogramm', programDate: '2012',
    positions: {
      'Wirtschaft': { stance: 'Marktwirtschaftlich', summary: 'Niedrigere Steuern, weniger Bürokratie, mehr Wettbewerb und Eigenverantwortung.', quote: 'Der Staat muss sich auf das Wesentliche konzentrieren.' },
      'Migration': { stance: 'Gesteuert & pragmatisch', summary: 'Einwanderung in den Arbeitsmarkt erleichtern, irreguläre Migration begrenzen.', quote: 'Wir brauchen ein Einwanderungsgesetz, das zum Land passt.' },
      'Klima & Energie': { stance: 'Marktbasiert', summary: 'CO2-Bepreisung, Innovation und Technologieoffenheit statt Detailvorgaben.', quote: 'Der Emissionshandel ist das effizienteste Klimainstrument.' },
      'Soziales': { stance: 'Aktivierend', summary: 'Anreize zur Arbeit, einfacher Staat, zielgenaue Hilfe.', quote: 'Aufstieg durch eigene Leistung muss sich lohnen.' },
      'Sicherheit': { stance: 'Rechtsstaat & Verteidigung', summary: 'Starke Bundeswehr, funktionierender Rechtsstaat, Bürgerrechte schützen.', quote: 'Freiheit braucht Sicherheit, aber Sicherheit darf Freiheit nicht zerstören.' },
      'Europa': { stance: 'Pro-europäisch', summary: 'Binnenmarkt stärken, Bürokratie abbauen, keine Schuldenunion ohne Kontrolle.', quote: 'Europa soll stark, aber schlank sein.' },
      'Digitalisierung': { stance: 'Vorreiter', summary: 'Digitale Verwaltung, Daten nutzen, Gründerfreundlichkeit, schnelle Netze.', quote: 'Deutschland muss digital endlich nach vorne kommen.' },
      'Bildung': { stance: 'Aufstieg', summary: 'Mehr Autonomie für Schulen, bessere Qualität, digitale Kompetenzen.', quote: 'Bildung ist der Schlüssel zu Freiheit.' }
    }
  },
  {
    id: 'linke', name: 'Die Linke', short: 'Die Linke', color: '#d46aa6',
    description: 'Demokratisch-sozialistische Partei. Fokus auf soziale Umverteilung, Mieten und öffentliche Daseinsvorsorge.',
    founded: 2007, orientation: 'Links', programUrl: 'https://www.die-linke.de/partei/programm/', programTitle: 'Parteiprogramm', programDate: '2011',
    positions: {
      'Wirtschaft': { stance: 'Umverteilend', summary: 'Höhere Steuern für Reiche, Mindestlohn anheben, starke Regulierung.', quote: 'Reichtum muss gerecht verteilt werden.' },
      'Migration': { stance: 'Offen & solidarisch', summary: 'Recht auf Asyl stärken, Fluchtursachen bekämpfen, sichere Wege schaffen.', quote: 'Kein Mensch ist illegal.' },
      'Klima & Energie': { stance: 'Sozial-ökologisch', summary: 'Klimaschutz mit sozialer Absicherung, Investitionen in ÖPNV und Wohnen.', quote: 'Klimaschutz darf nicht auf dem Rücken der Ärmsten stattfinden.' },
      'Soziales': { stance: 'Stark ausbauend', summary: 'Mietendeckel, armutsfeste Rente, höhere soziale Leistungen.', quote: 'Soziale Sicherheit ist ein Grundrecht.' },
      'Sicherheit': { stance: 'Zivil', summary: 'Abrüstung, Diplomatie, Polizei rechtsstaatlich kontrollieren.', quote: 'Frieden schafft man nicht mit Aufrüstung.' },
      'Europa': { stance: 'Solidarisch-europäisch', summary: 'Soziales Europa, Steuergerechtigkeit, Kritik an neoliberaler EU-Politik.', quote: 'Europa braucht Solidarität statt Sparzwang.' },
      'Digitalisierung': { stance: 'Gemeinwohl', summary: 'Digitale Teilhabe, Datenschutz, digitale Infrastruktur in öffentlicher Hand.', quote: 'Digitalisierung muss allen nutzen.' },
      'Bildung': { stance: 'Kostenfrei', summary: 'Gebührenfreie Bildung von Kita bis Uni, mehr Investitionen.', quote: 'Bildung darf nichts kosten.' }
    }
  },
  {
    id: 'afd', name: 'Alternative für Deutschland', short: 'AfD', color: '#6aa7d8',
    description: 'Rechtsnationale Partei. Fokus auf restriktive Migrationspolitik, nationale Souveränität und EU-Skepsis.',
    founded: 2013, orientation: 'Rechts / Nationalkonservativ', programUrl: 'https://www.afd.de/grundsatzprogramm/', programTitle: 'Grundsatzprogramm', programDate: '2016',
    positions: {
      'Wirtschaft': { stance: 'National-ökonomisch', summary: 'Steuern senken, Bürokratie abbauen, deutsche Industrie schützen.', quote: 'Wirtschaftspolitik muss zuerst den eigenen Bürgern dienen.' },
      'Migration': { stance: 'Stark restriktiv', summary: 'Irreguläre Migration stoppen, Abschiebungen konsequent umsetzen, Grenzen kontrollieren.', quote: 'Grenzen sichern, illegale Migration beenden.' },
      'Klima & Energie': { stance: 'Skeptisch', summary: 'Ablehnung aktueller Klimapolitik, Kernkraft/konventionelle Energie befürwortet.', quote: 'Die aktuelle Energiepolitik gefährdet den Wohlstand.' },
      'Soziales': { stance: 'Nationalprioritär', summary: 'Soziale Leistungen sichern, aber stärker an Staatsangehörigkeit/Beitragsleistung knüpfen.', quote: 'Sozialstaat für die eigenen Bürger sichern.' },
      'Sicherheit': { stance: 'Hart', summary: 'Mehr Polizei, härtere Strafen, stärkere nationale Kontrolle.', quote: 'Law and Order statt Kuscheljustiz.' },
      'Europa': { stance: 'EU-skeptisch', summary: 'Nationale Souveränität stärken, EU-Kompetenzen zurückbauen.', quote: 'Wir wollen ein Europa der Vaterländer.' },
      'Digitalisierung': { stance: 'Pragmatisch', summary: 'Digitale Verwaltung ausbauen, Datenschutz mit nationalem Fokus.', quote: 'Der Staat muss funktionieren – auch digital.' },
      'Bildung': { stance: 'Traditionell', summary: 'Leistungsorientierung, bewährte Bildungswege, weniger ideologische Bildungspolitik.', quote: 'Leistung und Wissen müssen wieder zählen.' }
    }
  }
];

