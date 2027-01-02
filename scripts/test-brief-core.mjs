#!/usr/bin/env node

import {

  parseRss,

  berlinDate,

  filterFutureItems,

  stripHibResourcePrefix,

  canonicalUrl,

  normalizeTitle,

  dedupeFeedItems,

  dedupeEntries,

  titlesAreNearDuplicate,

  classifyCategoryDetailed,

  effectiveCategory,

  isSelectableEntry,

  isRoutineEntry,

  isAppointmentEntry,

  politicalRelevance,

  isPoliticalItem,

  isPoliticalEntry,

  isClearlyNonPoliticalEntry,

  impactScore,

  relevanceScore,

  topEntries,

  limitEntriesPerDay,

  parseBoundedInt,

  numbersAreGrounded,

  validateDailySummary,

  finalizeDailySummary,

  buildDailySummaryPrompt,

  buildDailySummaryRepairPrompt,

  extendDailySummary,

  cleanEntryTitle,

  hasCopiedSpan,

  hasExcessiveCopiedSpan,

  isValidBriefSummary,
  isLiveblogEntry,

  extractAiText,

  summaryDatesFor,

  summaryIsGrounded,

  summarizeItem,

  BRIEF_SUMMARY_MAX_CHARS,

  BRIEF_SUMMARY_MAX_SENTENCES,

  SYSTEM_PROMPT,

  fetchFeed,

  FEEDS,

  POLITICAL_INSTITUTIONS,

  selectDiverseDayItems,

  isProgramListingTitle,

  politicalWeight,

  matchSummarySentenceEntry,

} from '../src/lib/brief-core.mjs';

import {

  composeBriefSummary,

  briefDetailPath,

  briefSummary,

  briefTeaser,

  briefCategoryLabel,

  institutionGroup,

  selectBriefEntries,

  splitBriefLead,

  isBriefItemNew,

  countBriefNew,

  formatBriefTimeBerlin,

  formatBriefDateTimeBerlin,

  briefUpdateHistory,

  groupBriefUpdates,

  briefDayLabel,

  composeBriefKeyPoints,

} from '../src/lib/brief-view.mjs';

import {
  filterFreshItems,
  findPreviousEntry,
  isAiEntry,
  previousSummaryStillValid,
  reusePreviousSummary,
} from './fetch-brief.mjs';



let failed = 0;

function ok(name, cond) {

  if (!cond) { console.error('FAIL:', name); failed++; } else { console.log('ok -', name); }

}

function eq(name, actual, expected) {

  ok(`${name} [${JSON.stringify(actual)} statt ${JSON.stringify(expected)}]`, actual === expected);

}



// --- RSS-Parsing -----------------------------------------------------------

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel>

<item><title><![CDATA[Abstimmung über Gesetzentwurf]]></title><link>https://example.org/a?utm_source=x</link><description>Der Bundestag hat abgestimmt.</description><category>Parlament</category><pubDate>Wed, 23 Dec 2026 10:00:00 GMT</pubDate></item>

<item><title>Zweite Meldung</title><link>https://example.org/b</link><description>Text.</description><pubDate>Wed, 23 Dec 2026 09:00:00 GMT</pubDate></item>

</channel></rss>`;

const parsed = parseRss(RSS);

eq('parseRss: zwei Einträge', parsed.length, 2);

eq('parseRss: Titel', parsed[0].title, 'Abstimmung über Gesetzentwurf');

eq('parseRss: Link', parsed[0].link, 'https://example.org/a?utm_source=x');

eq('parseRss: Kategorie', parsed[0].categories[0], 'Parlament');

eq('parseRss: Datum', parsed[0].date, '2026-12-23');

eq('berlinDate: 22:59 UTC ist in Deutschland noch der Vortag', berlinDate('2026-12-27T22:59:59Z'), '2026-12-27');

eq('berlinDate: 23:00 UTC ist in Deutschland schon der Folgetag', berlinDate('2026-12-27T23:00:00Z'), '2026-12-28');

const tzParsed = parseRss('<?xml version="1.0"?><rss version="2.0"><channel><item><title>Nachtrag</title><link>https://example.org/tz</link><description>Text.</description><pubDate>Sun, 27 Dec 2026 23:30:00 GMT</pubDate></item></channel></rss>');

eq('parseRss: GMT-Zeitstempel wird dem deutschen Kalendertag zugeordnet', tzParsed[0].date, '2026-12-28');

eq('filterFutureItems: verwirft Datum nach heute', filterFutureItems([{ date: '2026-12-28' }, { date: '2026-12-27' }], '2026-12-27').length, 1);

ok('filterFutureItems: übernimmt den heutigen Tag', filterFutureItems([{ date: '2026-12-27' }], '2026-12-27').length === 1);



// --- hib-Ressortpräfix -----------------------------------------------------

const HIB_RSS = `<?xml version="1.0"?><rss version="2.0"><channel>

<item><title>AfD fragt nach Förderung</title><link>https://example.org/hib</link><description>Recht und Verbraucherschutz/KleineAnfrage Über die Förderung verlangt die AfD-Fraktion Auskunft.</description><category>Recht und Verbraucherschutz</category><category>KleineAnfrage</category><pubDate>Wed, 23 Dec 2026 10:00:00 GMT</pubDate></item>

</channel></rss>`;

const hibParsed = parseRss(HIB_RSS);

eq('parseRss: hib-Ressortpräfix entfernt', hibParsed[0].description, 'Über die Förderung verlangt die AfD-Fraktion Auskunft.');

ok('parseRss: hib-Präfix nicht mehr enthalten', !hibParsed[0].description.includes('KleineAnfrage'));



eq(

  'stripHibResourcePrefix: Kategorien entfernen das Präfix',

  stripHibResourcePrefix('Recht und Verbraucherschutz/KleineAnfrage Über die Förderung.', ['Recht und Verbraucherschutz', 'KleineAnfrage']),

  'Über die Förderung.'

);

eq(

  'stripHibResourcePrefix: auch ohne Kategorien',

  stripHibResourcePrefix('Wirtschaft und Energie/Antwort Die Bundesregierung antwortet.'),

  'Die Bundesregierung antwortet.'

);

eq(

  'stripHibResourcePrefix: normaler Text bleibt',

  stripHibResourcePrefix('Die CDU/CSU-Fraktion fordert mehr Mittel.'),

  'Die CDU/CSU-Fraktion fordert mehr Mittel.'

);



// --- Normalisierung / Dedupe ---------------------------------------------

eq('canonicalUrl: Tracking und Fragment entfernt', canonicalUrl('https://example.org/a?utm_source=x&b=1#frag'), 'https://example.org/a?b=1');

eq('normalizeTitle: Datumspräfix entfernt', normalizeTitle('18.12.2026 | Bundesrat stimmt zu'), 'bundesrat stimmt zu');



const deduped = dedupeFeedItems([

  { title: 'Gleiche Meldung', link: 'https://example.org/a', date: '2026-12-22' },

  { title: 'Gleiche Meldung', link: 'https://example.org/a?utm_medium=y', date: '2026-12-23' },

]);

eq('dedupeFeedItems: Duplikat entfernt', deduped.length, 1);

eq('dedupeFeedItems: neuestes Datum gewinnt', deduped[0].date, '2026-12-23');



const merged = dedupeEntries([

  { title: 'Meldung X', date: '2026-12-23', tags: ['a'], sources: [{ label: 'A', url: 'https://example.org/a', date: '2026-12-23' }] },

  { title: 'Meldung X', date: '2026-12-23', tags: ['b'], sources: [{ label: 'B', url: 'https://example.org/b', date: '2026-12-23' }] },

]);

eq('dedupeEntries: ein Eintrag', merged.length, 1);

eq('dedupeEntries: Quellen zusammengeführt', merged[0].sources.length, 2);

ok('titlesAreNearDuplicate: gleiche Meldung unterschiedlich formuliert', titlesAreNearDuplicate(
  'SPD-Politiker Wiese will geheime Kanzlerwahl abschaffen',
  'Kanzlerwahl: SPD-Politiker fordert Ende der geheimen Wahl'
));
ok('titlesAreNearDuplicate: unterschiedliche Themen nicht zusammenführen', !titlesAreNearDuplicate(
  'SPD fordert Reform der Rente',
  'SPD fordert Reform der Migration'
));

const nearDeduped = dedupeFeedItems([
  { title: 'SPD-Politiker Wiese will geheime Kanzlerwahl abschaffen', link: 'https://a.example/wiese', date: '2026-12-29', categories: ['politik'] },
  { title: 'Kanzlerwahl: SPD-Politiker fordert Ende der geheimen Wahl', link: 'https://b.example/wiese', date: '2026-12-29', categories: ['audio'] },
]);
eq('dedupeFeedItems: Near-Duplikat entfernt', nearDeduped.length, 1);
eq('dedupeFeedItems: Near-Duplikat behält Kategorien', nearDeduped[0].categories.includes('audio'), true);

const nearMerged = dedupeEntries([
  { title: 'SPD-Politiker Wiese will geheime Kanzlerwahl abschaffen', date: '2026-12-29', tags: ['tagesschau'], sources: [{ label: 'Tagesschau', url: 'https://a.example/wiese', date: '2026-12-29' }] },
  { title: 'Kanzlerwahl: SPD-Politiker fordert Ende der geheimen Wahl', date: '2026-12-29', tags: ['ndr'], sources: [{ label: 'NDR', url: 'https://b.example/wiese', date: '2026-12-29' }] },
]);
eq('dedupeEntries: Near-Duplikat zusammengeführt', nearMerged.length, 1);
eq('dedupeEntries: Near-Duplikat Quellen zusammengeführt', nearMerged[0].sources.length, 2);

const differentDay = dedupeEntries([
  { title: 'SPD-Politiker Wiese will geheime Kanzlerwahl abschaffen', date: '2026-12-28', sources: [{ label: 'A', url: 'https://a.example/wiese', date: '2026-12-28' }] },
  { title: 'Kanzlerwahl: SPD-Politiker fordert Ende der geheimen Wahl', date: '2026-12-29', sources: [{ label: 'B', url: 'https://b.example/wiese', date: '2026-12-29' }] },
]);
eq('dedupeEntries: gleicher Titel an anderem Tag bleibt getrennt', differentDay.length, 2);



// --- Kategorien / Relevanz ------------------------------------------------

eq('classifyCategory: Abstimmung', classifyCategoryDetailed('Abstimmung über den Antrag', '').category, 'abstimmung');

eq('classifyCategory: Beschluss zählt als Abstimmung', classifyCategoryDetailed('Beschlussempfehlung des Ausschusses', '').category, 'abstimmung');

eq('classifyCategory: Gesetz', classifyCategoryDetailed('Gesetzentwurf zur Änderung', '').category, 'gesetz');

eq('classifyCategory: Tagesordnung', classifyCategoryDetailed('Tagesordnung der Sitzung', '').category, 'debatte');

eq('classifyCategory: hib-Anfrage "fragt zu"', classifyCategoryDetailed('AfD fragt zu Ausgaben aus Infrastruktur-Sondervermögen', '').category, 'kleine-anfrage');



const scoreAbstimmung = relevanceScore({ title: 'Abstimmung über den Gesetzentwurf', category: 'meldung' });

const scoreBeschluss = relevanceScore({ title: 'Beschluss gefasst', category: 'meldung' });

const scoreGesetz = relevanceScore({ title: 'Gesetzentwurf vorgelegt', category: 'meldung' });

ok('relevanceScore: Abstimmung > Beschluss', scoreAbstimmung > scoreBeschluss);

ok('relevanceScore: Beschluss > Gesetz', scoreBeschluss > scoreGesetz);



const ranked = topEntries([

  { title: 'Nur eine Meldung', category: 'meldung', date: '2026-12-23' },

  { title: 'Gesetzentwurf', category: 'gesetz', date: '2026-12-23' },

  { title: 'Abstimmung', category: 'abstimmung', date: '2026-12-23' },

], 3);

eq('topEntries: Abstimmung zuerst', ranked[0].title, 'Abstimmung');

eq('topEntries: Gesetz vor Meldung', ranked[1].title, 'Gesetzentwurf');



// --- Politikfilter ---------------------------------------------------------

const nonPolitical = [

  { title: '"Barber Angels" arbeiten kostenlos: Ein Haarschnitt für mehr Selbstvertrauen', description: 'Die "Barber Angels" schneiden Bedürftigen kostenlos die Haare und schenken damit Würde und Selbstwert. Ihr Markenzeichen ist der Rocker-Look.' },

  { title: '60 Jahre "Zwei glorreiche Halunken": Ein Italowestern schreibt Filmgeschichte', description: 'Vor 60 Jahren kam "The Good, the Bad and the Ugly" ins Kino. Der Western machte Clint Eastwood endgültig zum Weltstar.' },

  { title: 'Advent und Weihnachten erleben viele als Zeit großer Einsamkeit', description: 'Weihnachten ist das Fest der Familie - für viele aber nicht.' },

  { title: 'Wetter an Weihnachten wird windig und grau', description: 'Die Wetteraussichten für die Feiertage.' },

  { title: 'Schauspieler und Regisseur Clint Eastwood mit 96 Jahren gestorben', description: 'Der Western-Star starb im Alter von 96 Jahren.' },

  { title: 'Bundesliga: Bayern gewinnt Spitzenspiel', description: 'Fußball am Wochenende.' },

];

for (const item of nonPolitical) ok(`Politikfilter: raus (${item.title})`, !isPoliticalItem(item));

ok('Politikfilter: Barber Angels ist kein Politikthema', !politicalRelevance('"Barber Angels" arbeiten kostenlos: Ein Haarschnitt für mehr Selbstvertrauen', 'Rocker-Look').relevant);



const political = [

  { title: 'Bundestag beschließt Speicherpflicht für IP-Adressen', description: 'Die Abgeordneten stimmten für eine neue Regelung.' },

  { title: 'Bundesrat beschließt Spritpreisdeckel', description: 'Die Bundesregierung hatte den Ländern Zugeständnisse gemacht.' },

  { title: 'EU-Kommission verhängt Sanktionen', description: 'Brüssel reagiert auf den Angriff.' },

  { title: 'Koalition streitet über Asylpolitik', description: 'SPD und Union beraten über Abschiebungen.' },

  { title: 'Wirtschaftsministerin Reiche: Mit Energie anecken', description: 'Ihr Kurs in der Energiepolitik sorgt für Spannungen.' },

  { title: 'Kosten für Pflegeheime deutlich gestiegen', description: 'Etwa 800.000 Menschen leben in Pflegeheimen.' },

  { title: 'Raketeneinschläge in Kiew gemeldet', description: 'Tote in Saporischschja.' },

  { title: 'Israels neuer Regierungschef von Trump empfangen', description: 'Treffen in Florida.' },

];

for (const item of political) ok(`Politikfilter: bleibt (${item.title})`, isPoliticalItem(item));

ok('Politikfilter: institutionelle Quelle bleibt ungefiltert', isPoliticalItem({ title: 'Personal, Finanzierung und Tätigkeit des DEval', description: '' }, { institution: 'bundestag' }));

ok('Politikfilter: Tagesschau-Eintrag mit Kulturthema fällt raus', !isPoliticalEntry({ title: '60 Jahre "Zwei glorreiche Halunken": Ein Italowestern schreibt Filmgeschichte', summary: 'Clint Eastwood wurde zum Weltstar.', tags: ['tagesschau'] }));

ok('Politikfilter: Bundestags-Eintrag bleibt', isPoliticalEntry({ title: 'Personal, Finanzierung und Tätigkeit des DEval', summary: '', tags: ['bundestag'] }));



// --- Reichweite / Relevanz ------------------------------------------------

const beschlussEntry = { title: 'Bundesrat beschließt Spritpreisdeckel', summary: 'Die Regelung gilt ab Januar.', category: 'abstimmung', date: '2026-12-23' };

const anfrageEntry = { title: 'AfD fragt nach Förderung der Extremismusforschung', summary: 'Die Fraktion will Auskunft.', category: 'kleine-anfrage', date: '2026-12-23' };

ok('relevanceScore: Beschluss vor Kleiner Anfrage', relevanceScore(beschlussEntry) > relevanceScore(anfrageEntry));



const breitesThema = { title: 'Bundestag beschließt Rentenreform', summary: 'Die Reform betrifft Millionen Rentner.', category: 'gesetz', date: '2026-12-23' };

const einzelfall = { title: 'Verein erhält Preis', summary: 'Ein kleiner Verein in Musterstadt.', category: 'meldung', date: '2026-12-23' };

ok('impactScore: breites Thema betrifft mehr Menschen', impactScore(breitesThema) > impactScore(einzelfall));

ok('relevanceScore: breites Thema vor Einzelfall', relevanceScore(breitesThema) > relevanceScore(einzelfall));



const topWithAnfragen = topEntries([

  { title: 'Anfrage A', category: 'kleine-anfrage', date: '2026-12-23' },

  { title: 'Anfrage B', category: 'kleine-anfrage', date: '2026-12-23' },

  { title: 'Anfrage C', category: 'kleine-anfrage', date: '2026-12-23' },

  { title: 'Beschluss', category: 'abstimmung', date: '2026-12-23' },

  { title: 'Meldung', category: 'meldung', date: '2026-12-23' },

], 3);

eq('topEntries: höchstens eine Kleine Anfrage in den Top 3', topWithAnfragen.filter((e) => e.category === 'kleine-anfrage').length, 1);

eq('topEntries: Beschluss zuerst', topWithAnfragen[0].title, 'Beschluss');



const limited = limitEntriesPerDay([

  { title: 'A1', category: 'abstimmung', date: '2026-12-23' },

  { title: 'A2', category: 'abstimmung', date: '2026-12-23' },

  { title: 'A3', category: 'abstimmung', date: '2026-12-23' },

  { title: 'B1', category: 'meldung', date: '2026-12-22' },

], 2);

eq('limitEntriesPerDay: max 2 pro Tag', limited.filter((e) => e.date === '2026-12-23').length, 2);

eq('limitEntriesPerDay: anderer Tag bleibt erhalten', limited.filter((e) => e.date === '2026-12-22').length, 1);



// --- Zahlen-Prüfung der Tageszusammenfassung ------------------------------

ok('numbersAreGrounded: Zahl vorhanden', numbersAreGrounded('78 Prozent der Befragten', 'Es waren 78 Prozent.').ok);

ok('numbersAreGrounded: Zahl fehlt', !numbersAreGrounded('79 Prozent', 'Es waren 78 Prozent.').ok);

ok('numbersAreGrounded: kein Teilstring-Treffer', !numbersAreGrounded('78 Prozent', 'Es waren 780 Prozent.').ok);

ok('numbersAreGrounded: Tausenderpunkt normalisiert', numbersAreGrounded('1.000 Euro', '1000 Euro').ok);

ok('numbersAreGrounded: Zahlwort geprüft', !numbersAreGrounded('zwei Sitzungen', 'Sitzung 2').ok);



const dayItems = [

  { id: 'a', title: 'Abstimmung: 78 Prozent Zustimmung', summary: 'Der Bundestag stimmte mit 78 Prozent zu.', date: '2026-12-23', category: 'abstimmung', sources: [{ label: 'BT', url: 'https://example.org/a', date: '2026-12-23' }] },

  { id: 'b', title: 'Gesetz verabschiedet', summary: 'Das Gesetz wurde verabschiedet.', date: '2026-12-23', category: 'gesetz', sources: [{ label: 'BT', url: 'https://example.org/b', date: '2026-12-23' }] },

];

const validated = validateDailySummary('Der Bundestag stimmte mit 78 Prozent zu. Das sind 83 Prozent. Das Gesetz wurde verabschiedet.', dayItems);

eq('validateDailySummary: gültige Sätze bleiben', validated.kept.length, 2);

eq('validateDailySummary: ungeprüfter Satz verworfen', validated.dropped.length, 1);

ok('validateDailySummary: Grund nennt die Zahl', String(validated.dropped[0].reason).includes('83'));

const ungroundedDaily = validateDailySummary('Der Bundestag stimmte mit 78 Prozent zu. Der Bundesrat stimmte zu.', dayItems);

eq('validateDailySummary: nicht belegter Name wird verworfen', ungroundedDaily.kept.length, 1);

ok('validateDailySummary: Grund nennt den Namen', ungroundedDaily.dropped.some((d) => String(d.reason).includes('Bundesrat')));

const questionDaily = validateDailySummary('Der Bundestag stimmte mit 78 Prozent zu. Wie geht es weiter?', dayItems);

eq('validateDailySummary: Frage wird verworfen', questionDaily.kept.length, 1);

ok('validateDailySummary: Grund nennt Frage', questionDaily.dropped.some((d) => String(d.reason).includes('Frage')));

const longDailySentence = `Der Bundestag stimmte mit 78 Prozent zu und ${'beriet '.repeat(40)}über das Gesetz.`;

const longDaily = validateDailySummary(longDailySentence, dayItems);

eq('validateDailySummary: überlanger Satz wird verworfen', longDaily.kept.length, 0);

ok('validateDailySummary: Grund nennt Länge', longDaily.dropped.some((d) => String(d.reason).includes('zu lang')));

const copiedItems = [{ id: 'c', title: 'Beschluss zum Mietrecht', summary: 'Der Bundestag hat am Freitag mit großer Mehrheit ein neues Gesetz zur Begrenzung von Mieten in allen großen Städten beschlossen und zugleich Hilfen für Mieter verabschiedet.', date: '2026-12-23', category: 'gesetz', sources: [{ label: 'BT', url: 'https://example.org/c', date: '2026-12-23' }] }];

const copiedDaily = validateDailySummary(copiedItems[0].summary, copiedItems);

eq('validateDailySummary: lange wörtliche Passage wird verworfen', copiedDaily.kept.length, 0);

ok('validateDailySummary: Grund nennt wörtliche Passage', copiedDaily.dropped.some((d) => String(d.reason).includes('Wörtliche Passage')));



const fallback = finalizeDailySummary('', dayItems);

eq('finalizeDailySummary ohne Text: Top-Titel-Ersatz', fallback.kind, 'top-titles');

ok('finalizeDailySummary ohne Text: nicht als KI markiert', fallback.ai === false);

eq('finalizeDailySummary: Top-Titel vorhanden', fallback.top.length, 2);



const aiResult = finalizeDailySummary('Der Bundestag stimmte mit 78 Prozent zu. Das Gesetz wurde verabschiedet.', dayItems);

eq('finalizeDailySummary mit gültigem Text: KI', aiResult.kind, 'ai');

ok('finalizeDailySummary: als KI markiert', aiResult.ai === true);

eq('finalizeDailySummary: max 5 Sätze', aiResult.sentences.length <= 5, true);



const listResult = finalizeDailySummary('Hier ist die Zusammenfassung:\n1. Der Bundestag stimmte mit 78 Prozent zu.\n2. Das Gesetz wurde verabschiedet.', dayItems);

eq('finalizeDailySummary: Meta-Satz und Nummerierung entfernt', listResult.sentences.length, 2);

ok('finalizeDailySummary: kein Meta-Satz übernommen', !listResult.text.startsWith('Hier ist'));



// --- Workers-AI-Antwortformate -------------------------------------------

eq('extractAiText: response-Format', extractAiText({ response: 'Hallo Welt' }), 'Hallo Welt');

eq('extractAiText: OpenAI-choices-Format', extractAiText({ choices: [{ message: { content: 'Aus choices' } }] }), 'Aus choices');

eq('extractAiText: verschachteltes result', extractAiText({ result: { choices: [{ message: { content: 'Aus result' } }] } }), 'Aus result');

eq('extractAiText: leere Antwort', extractAiText({}), '');

eq('extractAiText: null', extractAiText(null), '');



// --- Tagesauswahl für die Zusammenfassung --------------------------------

const dayItems2 = [

  { date: '2026-12-22' }, { date: '2026-12-22' }, { date: '2026-12-22' },

  { date: '2026-12-23' },

];

eq('summaryDatesFor: automatisch neuester voller Tag', summaryDatesFor(dayItems2, '', { today: '2026-12-23' })[0], '2026-12-22');

ok('summaryDatesFor: "today" wird zusätzlich erzeugt', summaryDatesFor(dayItems2, 'today', { today: '2026-12-23' }).includes('2026-12-23'));

ok('summaryDatesFor: explizites Datum wird erzeugt', summaryDatesFor(dayItems2, '2026-12-21', { today: '2026-12-23' }).includes('2026-12-21'));

eq('summaryDatesFor: keine Dopplung', summaryDatesFor(dayItems2, 'today', { today: '2026-12-22' }).length, 1);

eq('summaryDatesFor: leer ohne Meldungen', summaryDatesFor([], 'today', { today: '2026-12-23' }).join(','), '2026-12-23');



// --- Prompt / Kopier-Schutz ----------------------------------------------

const prompt = buildDailySummaryPrompt(dayItems);

ok('buildDailySummaryPrompt: enthält Tagesmeldungen', prompt.user.includes('Abstimmung: 78 Prozent') && prompt.user.includes('Das Gesetz wurde verabschiedet'));

ok('buildDailySummaryPrompt: nennt das Datum', prompt.user.includes('2026-12-23'));

const unsortedPromptItems = [
  { id: 'low', title: 'Kleine Anfrage zu einem Thema', summary: 'Die Fraktion fragt nach Angaben der Regierung.', date: '2026-12-23', category: 'kleine-anfrage', sources: [{ label: 'BT', url: 'https://example.org/low', date: '2026-12-23' }] },
  { id: 'high', title: 'Abstimmung: 78 Prozent Zustimmung', summary: 'Der Bundestag stimmte mit 78 Prozent zu.', date: '2026-12-23', category: 'abstimmung', sources: [{ label: 'BT', url: 'https://example.org/high', date: '2026-12-23' }] },
];

const rankedPrompt = buildDailySummaryPrompt(unsortedPromptItems);

ok('buildDailySummaryPrompt: wichtigste Meldung zuerst', rankedPrompt.user.indexOf('Abstimmung: 78 Prozent Zustimmung') < rankedPrompt.user.indexOf('Kleine Anfrage zu einem Thema'));

ok('buildDailySummaryPrompt: kennzeichnet Kategorie und Wichtigkeit', rankedPrompt.user.includes('1. [Abstimmung]') && rankedPrompt.user.includes('nach Wichtigkeit sortiert'));

ok('buildDailySummaryPrompt: Regel für Top-Meldung im Systemprompt', rankedPrompt.system.includes('Beginne mit Meldung 1') && rankedPrompt.system.includes('Allgemeinplätze'));



ok('hasCopiedSpan: kopierte Passage erkannt',

  hasCopiedSpan('eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf', 'X eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf Y', 12));

ok('hasCopiedSpan: eigener Satz nicht erkannt',

  !hasCopiedSpan('Der Bundestag beriet über Haushalt und Verteidigung.', 'Der Bundestag hat am Mittwoch über den Haushalt beraten. Ein Beschluss steht noch aus.', 12));



// --- Quellbindung der KI-Kurzfassungen -----------------------------------

const groundedSource = 'Der Bundestag hat am Freitag die Anträge der Linken abgelehnt. Die Koalitionsfraktionen begrüßen die Reform. Bundeskanzler Merz sagte, 78 Prozent der Abgeordneten stimmten zu.';

ok('summaryIsGrounded: Artikel + Substantiv am Satzanfang', summaryIsGrounded('Der Bundestag lehnte die Anträge ab.', groundedSource).ok);

ok('summaryIsGrounded: Pronomen am Satzanfang', summaryIsGrounded('Sie begrüßen die Reform.', groundedSource).ok);

ok('summaryIsGrounded: Präposition mit Umlaut am Satzanfang', summaryIsGrounded('Für die Reform stimmten 78 Prozent.', groundedSource).ok);

ok('summaryIsGrounded: Flexion und Kompositum', summaryIsGrounded('Die Koalitionsfraktionen begrüßen die Reformen.', groundedSource).ok);

ok('summaryIsGrounded: Zahl vorhanden', summaryIsGrounded('78 Prozent stimmten zu.', groundedSource).ok);

const badNumber = summaryIsGrounded('79 Prozent stimmten zu.', groundedSource);

ok('summaryIsGrounded: erfundene Zahl wird abgelehnt', !badNumber.ok && badNumber.reason.includes('79'));

const badName = summaryIsGrounded('Bundeskanzler Scholz sagte dies.', groundedSource);

ok('summaryIsGrounded: erfundener Name wird abgelehnt', !badName.ok && badName.reason.includes('Scholz'));

const badOrg = summaryIsGrounded('Der Bundesrat stimmte zu.', groundedSource);

ok('summaryIsGrounded: erfundene Organisation wird abgelehnt', !badOrg.ok && badOrg.reason.includes('Bundesrat'));

ok('summaryIsGrounded: andere Schreibweise im Quelltext', summaryIsGrounded('Der Richterbund kritisiert das Alarmsignal.', 'Für den Richterbund ist das ein Alarmsignal.').ok);

ok('summaryIsGrounded: Kompositum aus Quellwort', summaryIsGrounded('Die Milliardenbereich-Pläne sind umstritten.', 'Der Bund rechnet mit einem zweistelligen Milliardenbetrag.').ok);

ok('summaryIsGrounded: allgemeine Sachbegriffe in eigenen Worten', summaryIsGrounded('Die Anträge wurden abgelehnt.', 'Das Gremium beriet am Freitag.').ok);

ok('summaryIsGrounded: Bundestag als allgemeiner Sachbegriff', summaryIsGrounded('Der Bundestag beschloss ein Bundesgesetz.', 'Das Parlament tagte.').ok);

ok('summaryIsGrounded: Kompositum aus allgemeinen Bestandteilen', summaryIsGrounded('Der Rechtsausschuss und die Koalitionsfraktionen beraten.', 'Das Gremium tagt.').ok);

ok('summaryIsGrounded: Kompositum mit Quellpräfix', summaryIsGrounded('Im Milliardenbereich sind 20 Milliarden Euro vorgesehen.', 'Der Haushalt umfasst 20 Milliarden Euro.').ok);

const badPersonAfterFix = summaryIsGrounded('Die Ministerin Müller sagte dies.', groundedSource);

ok('summaryIsGrounded: erfundener Personenname bleibt auffällig', !badPersonAfterFix.ok && badPersonAfterFix.reason.includes('Müller'));

const commonWordSource = 'Das Gremium beriet am Freitag über ein Vorhaben.';

const commonWords = [
  'Ziel', 'Ziele', 'Anzahl', 'Amtsinhaberin', 'Maßnahme', 'Aktion', 'Fortschritte', 'Jugendliche',
  'Politik', 'Wendepunkt', 'Höhe', 'Artikel', 'Lage', 'Region', 'Anstieg', 'Teilnehmer',
  'Arbeitsplätze', 'Union', 'Gleichzeitig', 'Raum', 'Zunahme', 'Kraft', 'Umstand', 'Abschnitt',
  'Aussage', 'Berichterstatter', 'Konflikt', 'Bericht', 'Ratsmitgliedern', 'Artikelserie', 'Zeit',
  'Rede', 'Streitkräfte', 'Alkoholmissbrauch', 'Zustand', 'Inselstaat', 'Stillstand', 'Projekt',
  'Metropole', 'USA', 'Frankreich', 'Baden', 'Nordrhein', 'Potenzial', 'Text', 'Nummern',
  'Vorfälle', 'Daraufhin', 'Ab', 'Dies', 'Maßnahme',
];
const commonWordFailures = commonWords.filter((word) => !summaryIsGrounded(`Die ${word} sind wichtig.`, commonWordSource).ok);

eq('summaryIsGrounded: alltägliche großgeschriebene Begriffe werden nicht als Namen verworfen', commonWordFailures.join(','), '');

ok('summaryIsGrounded: Vorname vor belegtem Nachnamen bleibt tolerierbar', summaryIsGrounded('Donald Trump sagte dies.', 'Trump sagte am Freitag dies.').ok);

ok('summaryIsGrounded: alleinstehender erfundener Vorname bleibt auffällig', !summaryIsGrounded('Donald sagte dies.', 'Trump sagte am Freitag dies.').ok);

const badOrgAfterFix = summaryIsGrounded('Der Bundesrat stimmte zu.', commonWordSource);

ok('summaryIsGrounded: erfundene Organisation bleibt auffällig', !badOrgAfterFix.ok && badOrgAfterFix.reason.includes('Bundesrat'));

const summaryRepairPrompt = buildDailySummaryRepairPrompt([{ title: 'Titel', sources: [{ label: 'Quelle' }] }], {
  kept: [],
  dropped: [{ sentence: 'Scholz sagte.', reason: 'Name/Begriff nicht im Quelltext: Scholz' }],
  missing: 1,
});
ok('buildSummaryRepairPrompt: nennt Titel, Quelle, verworfenen Entwurf und Grund', summaryRepairPrompt.user.includes('Titel') && summaryRepairPrompt.user.includes('Quelle') && summaryRepairPrompt.user.includes('Scholz sagte.') && summaryRepairPrompt.user.includes('Grund'));



// --- Fallback ohne gültige KI-Kurzfassung ---------------------------------

const excerptResult2 = await summarizeItem(

  { title: 'Testmeldung', link: 'https://example.org/excerpt', description: 'Der Bundestag hat am Freitag ein Gesetz beschlossen. Es soll im Januar gelten.', date: '2026-12-24' },

  { sourceLabel: 'Testquelle', tag: 'Test' },

  {}

);

eq('summarizeItem: Auszug aus Quellenbeschreibung als Fallback', excerptResult2.entry.aiMode, 'excerpt');

ok('summarizeItem: Auszug ist eigenständig und nicht KI-Entwurf', excerptResult2.entry.summary !== excerptResult2.entry.title && excerptResult2.entry.aiDraft === false);

eq('summarizeItem: Auszug-Status', excerptResult2.entry.status, 'Quellenbasiert (Auszug)');

const titleOnlyResult2 = await summarizeItem(

  { title: 'Nur Titel', link: 'https://example.org/title', description: '', date: '2026-12-24' },

  { sourceLabel: 'Testquelle', tag: 'Test' },

  {}

);

eq('summarizeItem: ohne Beschreibung bleibt der Titel', titleOnlyResult2.entry.aiMode, 'title-only');

eq('summarizeItem: Titel-Status', titleOnlyResult2.entry.status, 'Ohne KI (nur Titel)');

// --- Erweiterte KI-Kurzfassung: mehr Inhalt, klarer Rahmen -----------------

ok('SYSTEM_PROMPT: Kurzfassung verlangt 4 Sätze mit 350 bis 600 Zeichen',
  SYSTEM_PROMPT.includes(`${BRIEF_SUMMARY_MAX_SENTENCES} vollständige Sätze`) && SYSTEM_PROMPT.includes(`350 bis ${BRIEF_SUMMARY_MAX_CHARS} Zeichen`));

ok('SYSTEM_PROMPT: verlangt alle wichtigen Informationen ohne Füllsätze',
  SYSTEM_PROMPT.includes('alle wichtigen Informationen') && SYSTEM_PROMPT.includes('Ziel, Hintergrund, Folgen oder Reaktionen') && SYSTEM_PROMPT.includes('keine Wiederholungen'));

const longSummaryItem = {
  title: 'Bundestag beschließt Haushalt 2027',
  link: 'https://example.org/haushalt',
  description: 'Der Bundestag hat am Freitag den Haushalt für das Jahr 2027 beschlossen. Die Ausgaben steigen um 12 Milliarden Euro. Die Koalition begründet die Erhöhung mit Investitionen in Bahn und Schulen. Die Opposition kritisiert die neuen Schulden. Bundesfinanzminister Klingbeil sagte, die Schuldenbremse bleibe eingehalten.',
  date: '2026-12-24',
};

const longSummaryText = 'Das Parlament verabschiedete den Haushalt für das Jahr 2027. Die Ausgaben steigen um 12 Milliarden Euro. Für die Erhöhung nennt die Koalition Investitionen in Bahn und Schulen. Die Opposition kritisiert die neuen Schulden, und Finanzminister Klingbeil sagt, die Schuldenbremse bleibe eingehalten.';

const longAiResult = await summarizeItem(
  longSummaryItem,
  { sourceLabel: 'Testquelle', tag: 'Test' },
  { AI: { run: async () => ({ response: longSummaryText }) } }
);

eq('summarizeItem: vier Sätze der erweiterten Kurzfassung bleiben erhalten', longAiResult.entry.summary, longSummaryText);

ok('summarizeItem: erweiterte Kurzfassung ist KI-Entwurf', longAiResult.entry.aiDraft === true && longAiResult.entry.status === 'KI-Entwurf (quellenbasiert)');

const trimmedAiResult = await summarizeItem(
  longSummaryItem,
  { sourceLabel: 'Testquelle', tag: 'Test' },
  { AI: { run: async () => ({ response: `${longSummaryText} Die Beratung im Bundesrat folgt im Januar.` }) } }
);

eq('summarizeItem: mehr als vier Sätze werden auf vier begrenzt', trimmedAiResult.entry.summary, longSummaryText);

let repairCalls = 0;
const repairMessages = [];
const repairItem = {
  title: 'Bundestag lehnt Anträge der Linken ab',
  link: 'https://example.org/repair',
  description: 'Der Bundestag hat am Freitag die Anträge der Linken abgelehnt. Die Koalitionsfraktionen begrüßen die Reform. Bundeskanzler Merz sagte, 78 Prozent der Abgeordneten stimmten zu.',
  date: '2026-12-24',
};
const repairResult = await summarizeItem(
  repairItem,
  { sourceLabel: 'Testquelle', tag: 'Test' },
  {
    AI: {
      run: async (_model, options) => {
        repairCalls++;
        repairMessages.push(options.messages);
        return {
          response: repairCalls === 1
            ? 'Bundeskanzler Scholz sagte, 78 Prozent stimmten zu.'
            : 'Die Koalitionsfraktionen begrüßen die Reform. Merz verwies auf die 78 Prozent der Abgeordneten.',
        };
      },
    },
  }
);
ok('summarizeItem: abgelehnte Fassung wird einmal gezielt nachgearbeitet', repairCalls === 2 && repairResult.entry.aiDraft === true && repairResult.entry.summary.includes('Merz') && !repairResult.entry.summary.includes('Scholz'));
ok('summarizeItem: Nacharbeit enthält den Ablehnungsgrund', String(repairMessages[1]?.find((m) => m.role === 'user')?.content || '').includes('Name/Begriff nicht im Quelltext: Scholz'));

let rejectedRepairCalls = 0;
const rejectedRepairResult = await summarizeItem(
  repairItem,
  { sourceLabel: 'Testquelle', tag: 'Test' },
  {
    AI: {
      run: async () => {
        rejectedRepairCalls++;
        return { response: 'Bundeskanzler Scholz sagte, 79 Prozent stimmten zu.' };
      },
    },
  }
);
ok('summarizeItem: auch nach Nacharbeit ungültige Fassung fällt auf Auszug zurück', rejectedRepairCalls === 2 && rejectedRepairResult.entry.aiDraft === false && rejectedRepairResult.entry.aiMode === 'excerpt' && String(rejectedRepairResult.aiRejectReason || '').length > 0);

const copiedShortSource = 'Die Koalitionsfraktionen begrüßen die Reform.';
ok('hasExcessiveCopiedSpan: kurzer belegter Satzteil in längerer Kurzfassung bleibt zulässig', !hasExcessiveCopiedSpan(`${copiedShortSource} Weitere eigene Ausführungen zu den Beratungen und zum weiteren Ablauf folgen hier in eigenen Worten.`, copiedShortSource));
const copiedLongSource = 'Die Koalitionsfraktionen begrüßen die Reform und sehen darin einen wichtigen Schritt für die weitere Zusammenarbeit im Parlament.';
ok('hasExcessiveCopiedSpan: vollständig abgeschriebene Fassung wird verworfen', hasExcessiveCopiedSpan(copiedLongSource, copiedLongSource));

// --- Feed-Abruf: Timeout/Retry --------------------------------------------

const realFetch = globalThis.fetch;

let feedCalls = 0;

globalThis.fetch = async () => {

  feedCalls++;

  if (feedCalls < 3) throw new TypeError('fetch failed');

  return new Response('<?xml version="1.0"?><rss version="2.0"><channel><item><title>Testmeldung</title><link>https://example.org/test</link><description>Der Bundestag hat abgestimmt.</description><pubDate>Wed, 23 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>', { status: 200 });

};

try {

  const fetched = await fetchFeed({ url: 'https://example.org/feed.xml', institution: 'bundestag', sourceLabel: 'Test', tag: 'Test' });

  ok('fetchFeed: vorübergehender Fehler wird wiederholt', feedCalls === 3 && fetched.items.length === 1);

} finally {

  globalThis.fetch = realFetch;

}

globalThis.fetch = async () => new Response('<?xml version="1.0"?><rss version="2.0"><channel><item><title>Vorschau</title><link>https://example.org/vorschau</link><description>Der Bundestag berät morgen.</description><pubDate>Mon, 28 Dec 2026 09:58:07 GMT</pubDate></item></channel></rss>', { status: 200 });

try {

  const fetchedFuture = await fetchFeed({ url: 'https://example.org/feed.xml', institution: 'bundestag', sourceLabel: 'Test', tag: 'Test' }, { today: '2026-12-27' });

  ok('fetchFeed: Meldung mit Datum nach heute (deutsche Ortszeit) wird verworfen', fetchedFuture.items.length === 0);

  const fetchedToday = await fetchFeed({ url: 'https://example.org/feed.xml', institution: 'bundestag', sourceLabel: 'Test', tag: 'Test' }, { today: '2026-12-28' });

  ok('fetchFeed: Meldung am heutigen Tag bleibt erhalten', fetchedToday.items.length === 1);

} finally {

  globalThis.fetch = realFetch;

}

let notFoundCalls = 0;

globalThis.fetch = async () => { notFoundCalls++; return new Response('', { status: 404 }); };

try {

  let failed404 = false;

  try { await fetchFeed({ url: 'https://example.org/missing.xml', institution: 'bundestag', sourceLabel: 'Test', tag: 'Test' }); }

  catch (e) { failed404 = /HTTP 404/.test(e.message); }

  ok('fetchFeed: endgültiger 404 wird nicht wiederholt', failed404 && notFoundCalls === 1);

} finally {

  globalThis.fetch = realFetch;

}



// --- "Das Wichtigste" -----------------------------------------------------

const briefItems = [

  { title: 'Vierter Titel', summary: 'Vierter Titel. Gesundheit/Antwort Rest.', category: 'meldung', date: '2026-12-23', tags: ['Bundestag'] },

  { title: 'Erster Titel', summary: 'Erster Titel. Recht und Verbraucherschutz/KleineAnfrage Rest.', category: 'meldung', date: '2026-12-23', tags: ['Bundestag'] },

  { title: 'Dritter Titel', summary: 'Dritter Titel. Finanzen/KleineAnfrage Rest.', category: 'meldung', date: '2026-12-23', tags: ['Bundestag'] },

  { title: 'Zweiter Titel', summary: 'Zweiter Titel. Inneres/KleineAnfrage Rest.', category: 'meldung', date: '2026-12-23', tags: ['Bundestag'] },

];

const plainSummary = composeBriefSummary(briefItems);

eq('composeBriefSummary ohne KI: genau drei Titel', plainSummary.length, 3);

ok('composeBriefSummary ohne KI: nur Titel, keine Textreste', plainSummary.every((t) => briefItems.some((i) => i.title === t)));

ok('composeBriefSummary ohne KI: kein Ressortpräfix', plainSummary.every((t) => !t.includes('KleineAnfrage')));



const topTitles = composeBriefSummary(briefItems, { daySummary: { ai: false, top: [{ title: 'Top A' }, { title: 'Top B' }] } });

eq('composeBriefSummary ohne KI: Top-Titel aus der Tageszusammenfassung', topTitles.join('|'), 'Top A|Top B');



const manySentences = ['Eins.', 'Zwei.', 'Drei.', 'Vier.', 'Fünf.', 'Sechs.', 'Sieben.'];

const aiSummary = composeBriefSummary(briefItems, { daySummary: { ai: true, sentences: manySentences } });

eq('composeBriefSummary mit KI: höchstens fünf Sätze', aiSummary.length, 5);

eq('composeBriefSummary mit KI: erster ganzer Satz', aiSummary[0], 'Eins.');

eq('composeBriefSummary mit KI: letzter übernommener Satz', aiSummary[4], 'Fünf.');

eq('composeBriefSummary mit KI: auch mit max 10 höchstens fünf Sätze', composeBriefSummary(briefItems, { daySummary: { ai: true, sentences: manySentences }, max: 10 }).length, 5);

const aiFromText = composeBriefSummary(briefItems, { daySummary: { ai: true, text: 'Erster Satz. Zweiter Satz.' } });

eq('composeBriefSummary mit KI: Text wird in Sätze zerlegt', aiFromText.join(' '), 'Erster Satz. Zweiter Satz.');



// --- Detailseite und Karten-Teaser ----------------------------------------

eq('briefDetailPath: Datum und ID', briefDetailPath('2026-12-24', 'meldung-1'), '/brief/2026-12-24/meldung-1/');

eq('briefDetailPath: ungültiges Datum fällt auf Brief zurück', briefDetailPath('24.12.2026', 'meldung-1'), '/brief/');

eq('briefDetailPath: leere ID fällt auf Brief zurück', briefDetailPath('2026-12-24', ''), '/brief/');

eq('briefCategoryLabel: bekannte Kategorie', briefCategoryLabel('abstimmung'), 'Abstimmung');

eq('briefCategoryLabel: unbekannte Kategorie', briefCategoryLabel('sonstiges'), 'Meldung');



eq('briefSummary: vollständige Kurzfassung', briefSummary({ title: 'Titel', summary: 'Erster Satz. Zweiter Satz.' }), 'Erster Satz. Zweiter Satz.');

eq('briefSummary: what hat Vorrang vor summary', briefSummary({ title: 'Titel', summary: 'Kurz.', what: 'Vollständige Fassung.' }), 'Vollständige Fassung.');

eq('briefSummary: Titel als summary wird übersprungen und what genutzt', briefSummary({ title: 'Nur Titel', summary: 'Nur Titel', what: 'Eigenständige Kurzfassung.' }), 'Eigenständige Kurzfassung.');

eq('briefSummary: Titelpräfix wird entfernt', briefSummary({ title: 'Nur Titel', summary: 'Nur Titel. Eigenständige Kurzfassung.' }), 'Eigenständige Kurzfassung.');

eq('briefSummary: title-only ergibt leeren String', briefSummary({ title: 'Nur Titel', summary: 'Nur Titel', what: 'Nur Titel' }), '');

eq('briefSummary: Datumspräfix in summary wird entfernt', briefSummary({ title: 'Bundestag bringt Gesetz zu', summary: '18.12.2026 | Bundestag bringt Gesetz zu' }), '');

ok('institutionGroup: Bundestag erkannt', institutionGroup({ tags: ['Bundestag'] }) === 'bundestag');
ok('institutionGroup: Bundesregierung erkannt', institutionGroup({ tags: ['Bundesregierung'] }) === 'regierung');
ok('institutionGroup: Bundesrat erkannt', institutionGroup({ tags: ['Bundesrat'] }) === 'bundesrat');
ok('institutionGroup: feed.institution erkannt', institutionGroup({ feed: { institution: 'bundesrat' } }) === 'bundesrat');



const teaserSource = { title: 'Titel', summary: 'Erster Satz. Zweiter Satz. Dritter Satz.' };

eq('briefTeaser: höchstens zwei ganze Sätze', briefTeaser(teaserSource), 'Erster Satz. Zweiter Satz.');

ok('briefTeaser: kein abgeschnittenes Wort', !briefTeaser({ title: 'Titel', summary: 'Ein sehr langer erster Satz mit vielen Wörtern. Zweiter Satz.' }).endsWith('Wör…'));

eq('briefTeaser: Abkürzung z. B. trennt nicht', briefTeaser({ title: 'Titel', summary: 'Das gilt z. B. für den Bundestag. Zweiter Satz.' }), 'Das gilt z. B. für den Bundestag. Zweiter Satz.');

eq('briefTeaser: title-only ergibt leeren String', briefTeaser({ title: 'Nur Titel', summary: 'Nur Titel' }), '');

// --- Top-Meldung oben (unabhängig von der Quellgruppe) --------------------

const leadCandidates = [
  { id: 'bt', title: 'Kleine Anfrage aus dem Bundestag', summary: 'Die Fraktion fragt nach Mitteln.', category: 'kleine-anfrage', date: '2026-12-27', tags: ['Bundestag'], sources: [{ label: 'BT', url: 'https://example.org/bt', date: '2026-12-27' }] },
  { id: 'top', title: 'Serbien wählt ein neues Staatsoberhaupt', summary: 'In Serbien findet eine Präsidentschaftswahl statt.', category: 'meldung', date: '2026-12-27', tags: ['tagesschau'], sources: [{ label: 'Tagesschau', url: 'https://example.org/top', date: '2026-12-27' }] },
];
const groupCapItems = [
  ...Array.from({ length: 8 }, (_, i) => ({ id: `bt${i}`, title: `Bundestag beschließt Gesetz ${i}`, category: 'gesetz', tags: ['Bundestag'], date: '2026-12-30' })),
  ...Array.from({ length: 4 }, (_, i) => ({ id: `r${i}`, title: `Regierung beschließt Gesetz ${i}`, category: 'gesetz', tags: ['Bundesregierung'], date: '2026-12-30' })),
];
const cappedByGlobalMax = selectBriefEntries(groupCapItems, { max: 10 });
ok('selectBriefEntries: globales max 10 erreicht', cappedByGlobalMax.length, 10);
ok('selectBriefEntries: Bundestag-Cap 6 eingehalten', cappedByGlobalMax.filter((e) => institutionGroup(e) === 'bundestag').length <= 6);
ok('selectBriefEntries: Regierung bis Cap sinnvoll begrenzt', cappedByGlobalMax.filter((e) => institutionGroup(e) === 'regierung').length <= 5);

const leadSplit = splitBriefLead(selectBriefEntries(leadCandidates));
eq('splitBriefLead: globale Top-Meldung zuerst', leadSplit.lead?.id, 'top');
ok('splitBriefLead: Top-Meldung nicht zusätzlich in den Gruppen', leadSplit.rest.every((entry) => entry.id !== 'top'));
eq('splitBriefLead: Rest enthält die übrigen Meldungen', leadSplit.rest.length, 1);







// --- Quellenerweiterung: Atom, content:encoded, Politikfilter ------------

const ATOM = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
<entry><title>Hauseinsturz in Leverkusen</title><link rel="self" href="https://example.org/self"/><link rel="alternate" href="https://example.org/atom-a"/><published>2026-12-29T13:59:56Z</published><updated>2026-12-29T14:05:00Z</updated><summary>Die Rettungskräfte suchen nach Vermissten.</summary><category term="NRW"/></entry>
<entry><title>Zweiter Atom-Eintrag</title><link href="https://example.org/atom-b"/><updated>2026-12-28T10:00:00Z</updated><content type="html">&lt;p&gt;Der Bundestag berät.&lt;/p&gt;</content></entry>
</feed>`;
const atomParsed = parseRss(ATOM);
eq('parseRss: Atom-Einträge', atomParsed.length, 2);
eq('parseRss: Atom-Titel', atomParsed[0].title, 'Hauseinsturz in Leverkusen');
eq('parseRss: Atom-Link rel=alternate', atomParsed[0].link, 'https://example.org/atom-a');
eq('parseRss: Atom-Datum aus published', atomParsed[0].date, '2026-12-29');
eq('parseRss: Atom-Zusammenfassung', atomParsed[0].description, 'Die Rettungskräfte suchen nach Vermissten.');
eq('parseRss: Atom-Kategorie term', atomParsed[0].categories[0], 'NRW');
eq('parseRss: Atom-Link ohne rel', atomParsed[1].link, 'https://example.org/atom-b');
eq('parseRss: Atom-Datum aus updated', atomParsed[1].date, '2026-12-28');
eq('parseRss: Atom-content als Beschreibung', atomParsed[1].description, 'Der Bundestag berät.');

const CONTENT_FALLBACK = `<?xml version="1.0"?><rss version="2.0"><channel><item><title>Leere Beschreibung</title><link>https://example.org/rbb</link><description></description><content:encoded><![CDATA[<p>Der Landtag hat beschlossen.</p>]]></content:encoded><pubDate>Tue, 29 Dec 2026 10:00:00 +0100</pubDate></item></channel></rss>`;
eq('parseRss: content:encoded als Fallback bei leerer Beschreibung', parseRss(CONTENT_FALLBACK)[0].description, 'Der Landtag hat beschlossen.');

ok('Politikfilter: Medien-Feed muss Filter bestehen', !isPoliticalItem({ title: 'Personal, Finanzierung und Tätigkeit des DEval', description: '' }, { institution: 'medien' }));
ok('Politikfilter: Destatis-Feed muss Filter bestehen', !isPoliticalItem({ title: 'Herbstaussaat zur Ernte 2027', description: 'Anbau von Wintergetreide.' }, { institution: 'destatis' }));
ok('Politikfilter: Hunderte löst keinen Hund-Treffer aus', politicalRelevance('Hunderte Menschen protestieren vor US-Botschaft in Berlin', 'Angriff auf Kuba').relevant);
ok('Politikfilter: Modellregion löst keinen Mode-Treffer aus', politicalRelevance('Bessere Versorgung bei Endometriose: Saarland möchte Modellregion werden', 'Die Krankenkassen sollen die Kosten übernehmen.').relevant);
ok('Politikfilter: Reisewarnung löst keinen Reise-Treffer aus', !politicalRelevance('Reisewarnung für Region', 'Angriff auf Kuba').topics.includes('lifestyle'));
ok('Politikfilter: RKI-Signal trifft nicht in Türkische Küche', !politicalRelevance('Türkische Küche in Deutschland: Mehr als nur Döner', 'Einwanderer aus der Türkei haben Deutschlands Esskultur bereichert.').topics.includes('soziales'));
ok('Politikfilter: Gesetzgeber ist kein Gesetzes-Signal', !politicalRelevance('Winterwetter: Bußgelder für Autofahrer', 'Der Gesetzgeber hat Bußgelder vorgesehen.').topics.includes('gesetz'));
ok('Politikfilter: Tipps für Silvester fällt raus', !isPoliticalItem({ title: 'Böller und Raketen: Die wichtigsten Tipps für Silvester', description: 'Was Kunden für die eigene Sicherheit beachten sollten.' }, { institution: 'medien' }));
ok('Politikfilter: Kuriose Kriminalfälle fällt raus', !isPoliticalItem({ title: 'Kuriose Kriminalfälle aus NRW 2026', description: 'Die Polizei ermittelte in zehn Fällen.' }, { institution: 'medien' }));
ok('Politikfilter: Winterwetter fällt raus', !isPoliticalItem({ title: 'Winterwetter: Bußgelder für Autofahrer bei Eis und Schnee', description: 'Der Gesetzgeber hat Regeln vorgesehen.' }, { institution: 'medien' }));
ok('Politikfilter: Medien-Eintrag bleibt als relevanter Eintrag', isPoliticalEntry({ title: 'Koalition streitet über Asylpolitik', summary: 'SPD und Union beraten über Abschiebungen.', tags: ['zdf'] }));

for (const title of [
  'Politbarometer vom 10. Dezember 2026',
  'heute journal vom 28. Dezember 2026',
  'Berlin direkt vom 13. Dezember 2026',
  'Was nun, Herr Merz?',
  'Toll! Satirischer Jahresrückblick 2026',
  'MDR aktuell live: Ukrainekrieg - Der Job als Kriegsreporter',
  'NDR Info 21:45 | 28.12.2026',
]) {
  ok(`Politikfilter: Programmhinweis fällt raus (${title})`, !isPoliticalItem({ title, description: 'Bundestag, Regierung und Gesetz' }, { institution: 'medien' }));
}
ok('isProgramListingTitle: erkennt Programmhinweis', isProgramListingTitle('Politbarometer vom 10. Dezember 2026') && !isProgramListingTitle('Politbarometer zeigt Umfragewerte'));

// --- Feed-Metadaten und Tagesauswahl mit Quellenvielfalt -------------------

ok('FEEDS: alle Einträge haben vollständige Metadaten', FEEDS.every((f) => f.url && f.tag && f.institution && f.sourceLabel));
eq('FEEDS: keine doppelten URLs', new Set(FEEDS.map((f) => f.url)).size, FEEDS.length);
ok('FEEDS: Medienquellen und amtliche Statistik enthalten', ['zdf', 'dlf', 'br24', 'rbb24', 'ndr', 'mdr', 'swr', 'wdr', 'hessenschau', 'dw', 'destatis'].every((tag) => FEEDS.some((f) => f.tag === tag)));
ok('POLITICAL_INSTITUTIONS: nur Bundestag, Bundesregierung, Bundesrat', POLITICAL_INSTITUTIONS.join(',') === 'bundestag,bundesregierung,bundesrat');

const dayPool = [
  ...Array.from({ length: 5 }, (_, i) => ({ id: `bt${i}`, title: `Bundestag beschließt Gesetz ${i}`, date: '2026-12-29', category: 'abstimmung', feed: { institution: 'bundestag', tag: 'Bundestag' } })),
  ...Array.from({ length: 4 }, (_, i) => ({ id: `gov${i}`, title: `Regierung beschließt Vorhaben ${i}`, date: '2026-12-29', category: 'regierung', feed: { institution: 'bundesregierung', tag: 'Bundesregierung' } })),
  { id: 'br0', title: 'Bundesrat stimmt zu', date: '2026-12-29', category: 'abstimmung', feed: { institution: 'bundesrat', tag: 'Bundesrat' } },
  { id: 'zdf0', title: 'ZDF-Meldung A', date: '2026-12-29', category: 'meldung', feed: { institution: 'medien', tag: 'zdf' } },
  { id: 'zdf1', title: 'ZDF-Meldung B', date: '2026-12-29', category: 'meldung', feed: { institution: 'medien', tag: 'zdf' } },
  { id: 'br240', title: 'BR24-Meldung', date: '2026-12-29', category: 'meldung', feed: { institution: 'medien', tag: 'br24' } },
  { id: 'tag0', title: 'Tagesschau-Meldung', date: '2026-12-29', category: 'meldung', feed: { institution: 'tagesschau', tag: 'tagesschau' } },
];
const diverse = selectDiverseDayItems(dayPool, 8);
eq('selectDiverseDayItems: höchstens 8 Einträge', diverse.length, 8);
eq('selectDiverseDayItems: Bundestag gedeckelt', diverse.filter((e) => e.feed.institution === 'bundestag').length, 3);
eq('selectDiverseDayItems: Bundesregierung gedeckelt', diverse.filter((e) => e.feed.institution === 'bundesregierung').length, 2);
eq('selectDiverseDayItems: mindestens zwei Medienmeldungen', diverse.filter((e) => ['medien', 'tagesschau'].includes(e.feed.institution)).length >= 2, true);
const mediaOutlets = diverse.filter((e) => ['medien', 'tagesschau'].includes(e.feed.institution)).map((e) => e.feed.tag);
eq('selectDiverseDayItems: keine doppelte Medienquelle am selben Tag', new Set(mediaOutlets).size, mediaOutlets.length);
ok('selectDiverseDayItems: Top-Meldung bleibt erhalten', diverse.some((e) => e.id === 'bt0'));
ok('selectDiverseDayItems: ZDF nur einmal am selben Tag', diverse.filter((e) => e.feed.tag === 'zdf').length <= 1);

// --- Regression: Nicht-politische Wettbewerbs-/Tourismusmeldungen ----------

const geiseltalseeTitle = 'Geiseltalsee als schönster Tauchort der Welt nominiert';

const geiseltalseeText = 'Der Geiseltalsee im Süden von Sachsen-Anhalt könnte bald der schönste Tauchort der Welt sein. Das Gewässer muss sich in einer Abstimmung mit Orten in Dänemark und Mikronesien messen.';

const geiseltalseeRel = politicalRelevance(geiseltalseeTitle, geiseltalseeText);

ok('Politikfilter: Tauchort-Wettbewerb ist kein Politikthema', !geiseltalseeRel.relevant);

ok('Politikfilter: Tauchort-Wettbewerb wird als Tourismus/Wettbewerb erkannt', geiseltalseeRel.topics.includes('tourismus') && geiseltalseeRel.topics.includes('wettbewerb'));

ok('Politikfilter: Tauchort-Wettbewerb fällt im Medien-Feed raus', !isPoliticalItem({ title: geiseltalseeTitle, description: geiseltalseeText }, { institution: 'medien' }));

ok('Politikfilter: Tauchort-Wettbewerb ist kein relevanter Brief-Eintrag', !isPoliticalEntry({ title: geiseltalseeTitle, summary: geiseltalseeText, tags: ['mdr', 'Automatisch'] }));

eq('classifyCategory: Tauchort-Wettbewerb ist keine Abstimmung', classifyCategoryDetailed(geiseltalseeTitle, geiseltalseeText).category, 'meldung');

eq('classifyCategory: Online-Abstimmung zum schönsten Ort ist keine Abstimmung', classifyCategoryDetailed('Online-Abstimmung: schönster Tauchort gesucht', 'Stimmen Sie für Ihren Favoriten ab.').category, 'meldung');

eq('classifyCategory: Abstimmung über Gesetzentwurf bleibt Abstimmung', classifyCategoryDetailed('Abstimmung über den Gesetzentwurf', 'Der Bundestag stimmt ab.').category, 'abstimmung');

ok('Politikfilter: Abstimmung im Bundestag bleibt politisch', politicalRelevance('Bundestag stimmt über Gesetzentwurf ab', 'Die Abstimmung fand namentlich statt.').relevant);

ok('Politikfilter: Leserwahl zum schönsten Ort fällt raus', !isPoliticalItem({ title: 'Leserwahl: Das ist der schönste Ort Deutschlands', description: 'Stimmen Sie ab und gewinnen Sie.' }, { institution: 'medien' }));

const geiseltalseeEntry = { id: 'geo', title: geiseltalseeTitle, summary: geiseltalseeText, what: geiseltalseeText, category: 'abstimmung', date: '2026-12-29', tags: ['mdr', 'Automatisch'], sources: [{ label: 'MDR', url: 'https://example.org/geo', date: '2026-12-29' }] };

const realVoteEntry = { id: 'vote', title: 'Bundestag beschließt Gesetzentwurf', summary: 'Der Bundestag hat den Gesetzentwurf beschlossen.', category: 'abstimmung', date: '2026-12-29', tags: ['bundestag'], sources: [{ label: 'BT', url: 'https://example.org/vote', date: '2026-12-29' }] };

ok('relevanceScore: unpolitische Wettbewerbsmeldung wird herabgestuft', relevanceScore(geiseltalseeEntry) < relevanceScore(realVoteEntry));

ok('relevanceScore: unpolitische Wettbewerbsmeldung erhält keine Top-Bewertung', relevanceScore(geiseltalseeEntry) <= 10);

ok('topEntries: unpolitische Wettbewerbsmeldung wird nicht Top-Meldung', topEntries([geiseltalseeEntry, realVoteEntry], 3).every((e) => e.id !== 'geo'));

ok('isClearlyNonPoliticalEntry: erkennt Tauchort-Wettbewerb', isClearlyNonPoliticalEntry(geiseltalseeEntry));

const geoSelected = selectBriefEntries([geiseltalseeEntry, realVoteEntry]);

ok('selectBriefEntries: unpolitische Wettbewerbsmeldung wird nicht ausgewählt', geoSelected.every((e) => e.id !== 'geo'));

const diverseGeo = selectDiverseDayItems([geiseltalseeEntry, realVoteEntry], 8);

ok('selectDiverseDayItems: unpolitische Wettbewerbsmeldung wird nicht ausgewählt', diverseGeo.every((e) => e.id !== 'geo'));

// --- Regression: Klassifikation, Kategorie-Normalisierung und Routinefilter ---

eq('classifyCategory: hochgesetzte Zahlen sind kein Gesetz', classifyCategoryDetailed('Tempo 80 statt Tempo 30', 'Unbekannte haben die Zahlen hochgesetzt.').category, 'meldung');

eq('classifyCategory: eingesetzte Stoffe sind kein Gesetz', classifyCategoryDetailed('Treibhauseffekt sinkt', 'Die eingesetzten Gase gingen zurück.').category, 'meldung');

eq('classifyCategory: gesetzlich Versicherte sind kein Gesetz', classifyCategoryDetailed('Änderungen 2027', 'Gesetzlich Krankenversicherte müssen mehr tragen.').category, 'meldung');

eq('classifyCategory: Gesetzeskompositum wird erkannt', classifyCategoryDetailed('Vorteile für E-Autos', 'Das Elektromobilitätsgesetz gewährt Vorteile.').category, 'gesetz');

eq('classifyCategory: Verordnungskompositum wird erkannt', classifyCategoryDetailed('Umsetzung der EU-Entwaldungsverordnung', 'Die Verordnung ist in Kraft.').category, 'gesetz');

eq('classifyCategory: Bundesrat stimmt Reform zu', classifyCategoryDetailed('18.12.2026 | Führerscheinreform: Bundesrat stimmt Modernisierung mit Maßgaben zu', '').category, 'abstimmung');

eq('classifyCategory: Kritik an der Regierung ist keine Regierungshandlung', classifyCategoryDetailed('Umwelt-Negativpreis für Energiepolitik der Bundesregierung', 'Der Naturschutzbund verleiht der Bundesregierung den Negativpreis. Die Organisation kritisiert die Politik.').category, 'meldung');

eq('classifyCategory: Richterbund-Kritik ist keine Regierungshandlung', classifyCategoryDetailed('Richterbund kritisiert Personalie von AfD-Justizminister', 'Der Richterbund warnt vor der Personalie des Ministers.').category, 'meldung');

const staleCategoryEntry = { title: 'Tempo 80 statt Tempo 30', summary: 'Unbekannte haben die Zahlen hochgesetzt.', category: 'gesetz', tags: ['mdr'] };

eq('effectiveCategory: überschreibt veraltete gespeicherte Kategorie', effectiveCategory(staleCategoryEntry), 'meldung');

eq('effectiveCategory: behält gespeicherte Kategorie ohne Textsignale', effectiveCategory({ title: 'A1', category: 'abstimmung' }), 'abstimmung');

const anfrageMitGesetz = { title: 'Enge Grenzen für Zurückstellung von Reservisten', summary: 'Die Bundesregierung beantwortet eine Anfrage der AfD zum Reservestärkungsgesetz.', category: 'gesetz', tags: ['bundestag'], date: '2026-12-29' };

eq('effectiveCategory: Antwort auf Anfrage wird Kleine Anfrage', effectiveCategory(anfrageMitGesetz), 'kleine-anfrage');

ok('relevanceScore: Kleine Anfrage bleibt niedrig', relevanceScore(anfrageMitGesetz) <= 20);

const unweltPreis = { title: 'Umwelt-Negativpreis für Energiepolitik der Bundesregierung', summary: 'Der Naturschutzbund verleiht der Bundesregierung den Negativpreis. Die Organisation kritisiert die Energiepolitik. Die Bundesregierung erhält die Auszeichnung für ihre Energiepolitik.', category: 'regierung', tags: ['tagesschau'], date: '2026-12-30' };

ok('Politikfilter: Auszeichnung ist kein Wettbewerbssignal', !politicalRelevance(unweltPreis.title, unweltPreis.summary).topics.includes('wettbewerb'));

ok('relevanceScore: Negativpreis-Kritik rankt nicht als Regierungsentscheidung', relevanceScore(unweltPreis) < 100);

ok('isSelectableEntry: Termin/Tagesordnung wird ausgeschlossen', !isSelectableEntry({ title: 'Parlament: Tagesordnung komplett (120. - 122. Sitzung)', category: 'debatte', tags: ['bundestag'] }));

ok('isSelectableEntry: Akkreditierungsstelle wird ausgeschlossen', !isSelectableEntry({ title: 'Akkreditierungsstelle vom 24. bis 31. Dezember 2026 geschlossen', category: 'meldung', tags: ['bundestag'] }));

ok('isSelectableEntry: Wochenzeitung ohne Routinewort bleibt auswählbar', isSelectableEntry({ title: 'Wochenzeitung „Das Parlament“: Demokratieforscher sieht zweite Zeitenwende', summary: 'Der Forscher sieht in der Wahl des Ministerpräsidenten eine Zeitenwende.', category: 'meldung', tags: ['bundestag'] }));

ok('isAppointmentEntry: Datumspräfix allein ist kein Termin', !isAppointmentEntry({ title: '18.12.2026 | Bundesrat bringt Gesetzentwurf auf den Weg', category: 'gesetz' }));

ok('isRoutineEntry: Wochenzeitung ist keine Routine', !isRoutineEntry({ title: 'Wochenzeitung „Das Parlament“: Interview mit Demokratieforscher', category: 'meldung' }));

// --- Optimierungen: Titelbereinigung, Quellbindung, Dedupe, Nacharbeit ----

eq('cleanEntryTitle: Datumspräfix wird entfernt', cleanEntryTitle('18.12.2026 | Führerscheinreform: Bundesrat stimmt zu'), 'Führerscheinreform: Bundesrat stimmt zu');

eq('cleanEntryTitle: Titel ohne Präfix bleibt unverändert', cleanEntryTitle('Bundestag beschließt Haushalt'), 'Bundestag beschließt Haushalt');

const hyphenGrounded = summaryIsGrounded('Die Bundesregierung plant Vorteile für E-Auto-Nutzer.', 'Das Elektromobilitätsgesetz gewährt Nutzern von E-Autos Vorteile wie Busspuren.');
ok('summaryIsGrounded: Bindestrich-Kompositum aus belegten Bestandteilen', hyphenGrounded.ok);

const hyphenBad = summaryIsGrounded('Die Bundesregierung plant Vorteile für E-Auto-Nutzer.', 'Das Elektromobilitätsgesetz gewährt Vorteile.');
ok('summaryIsGrounded: erfundener Bindestrich-Bestandteil bleibt auffällig', !hyphenBad.ok && /: E$/.test(hyphenBad.reason));

const dedupeRicher = dedupeEntries([
  { id: 'a', title: 'Bundestag beschließt Haushalt', date: '2026-12-23', summary: 'Bundestag beschließt Haushalt', aiMode: 'title-only', sources: [{ label: 'BT', url: 'https://example.org/a?utm_source=x', date: '2026-12-23' }], tags: ['Bundestag'] },
  { id: 'b', title: 'Bundestag beschließt Haushalt', date: '2026-12-23', summary: 'Der Bundestag hat den Haushalt beschlossen.', aiMode: 'workers-ai-rest', aiDraft: true, status: 'KI-Entwurf (quellenbasiert)', sources: [{ label: 'Agentur', url: 'https://example.org/b', date: '2026-12-23' }], tags: ['Automatisch'] },
]);
eq('dedupeEntries: Quellen werden über alle URLs zusammengeführt', dedupeRicher[0].sources.length, 2);
ok('dedupeEntries: aussagekräftigere Kurzfassung bleibt erhalten', dedupeRicher[0].summary === 'Der Bundestag hat den Haushalt beschlossen.' && dedupeRicher[0].aiDraft === true);

const repairSummaryItems = [
  { id: 's1', title: 'Bundestag beschließt Haushalt', summary: 'Der Bundestag hat den Haushalt beschlossen.', date: '2026-12-23', category: 'gesetz', tags: ['Bundestag'], sources: [{ label: 'BT', url: 'https://example.org/s1', date: '2026-12-23' }] },
  { id: 's2', title: 'Bundesrat stimmt Reform zu', summary: 'Der Bundesrat hat der Reform zugestimmt.', date: '2026-12-23', category: 'abstimmung', tags: ['Bundesrat'], sources: [{ label: 'BR', url: 'https://example.org/s2', date: '2026-12-23' }] },
];
const repairPrompt = buildDailySummaryRepairPrompt(repairSummaryItems, { kept: ['Der Bundestag hat den Haushalt beschlossen.'], dropped: [{ sentence: 'Falsch 99.', reason: 'Zahl nicht in den Quellen: 99' }], missing: 4 });
ok('buildDailySummaryRepairPrompt: fordert genau fehlende Sätze', repairPrompt.user.includes('genau 4 neue') && repairPrompt.user.includes('Der Bundestag hat den Haushalt beschlossen.'));
ok('buildDailySummaryRepairPrompt: nennt verworfene Sätze mit Grund', repairPrompt.user.includes('Zahl nicht in den Quellen: 99'));

const baseDaily = finalizeDailySummary('Der Bundestag hat den Haushalt beschlossen.', repairSummaryItems);
const extendedDaily = extendDailySummary(baseDaily, 'Der Bundesrat hat der Reform zugestimmt. Der Bundesrat hat der Reform zugestimmt. Erfundene 123 Milliarden.', repairSummaryItems);
ok('extendDailySummary: gültiger neuer Satz wird ergänzt', extendedDaily.sentences.includes('Der Bundesrat hat der Reform zugestimmt.'));
ok('extendDailySummary: Dopplung und erfundene Zahl werden verworfen', extendedDaily.dropped.some((d) => d.reason === 'Dopplung') && extendedDaily.dropped.some((d) => /Zahl/.test(d.reason)));
eq('extendDailySummary: Text entspricht den akzeptierten Sätzen', extendedDaily.text, extendedDaily.sentences.join(' '));

const summarizedWithPrefix = await summarizeItem(
  { title: '18.12.2026 | Führerscheinreform: Bundesrat stimmt zu', link: 'https://example.org/prefix', description: 'Der Bundesrat hat der Reform zugestimmt.', date: '2026-12-18' },
  { sourceLabel: 'Testquelle', tag: 'Bundestag' },
  {}
);
eq('summarizeItem: Datumspräfix wird aus dem Anzeigetitel entfernt', summarizedWithPrefix.entry.title, 'Führerscheinreform: Bundesrat stimmt zu');

// --- Fetch-Pipeline: globale Altersgrenze und KI-Wiederverwendung ----

const freshnessItems = [
  { date: '2026-12-20', title: 'Alt', link: 'https://example.org/alt' },
  { date: '2026-12-30', title: 'Neu', link: 'https://example.org/neu' },
];
const freshCut = filterFreshItems(freshnessItems, 7, '2026-12-30');
eq('filterFreshItems: globale Altersgrenze (Referenzdatum)', freshCut.length, 1);
ok('filterFreshItems: globale Altersgrenze (Referenzdatum): neuer Eintrag bleibt', freshCut.some((i) => i.date === '2026-12-30'));

// Ungültige Referenzdaten dürfen keinen RangeError oder leeren Filter auslösen.
let invalidRefCut = null;
let invalidRefThrew = false;
try {
  invalidRefCut = filterFreshItems(freshnessItems, 7, 'kein-datum');
} catch {
  invalidRefThrew = true;
}
ok('filterFreshItems: ungültiges Referenzdatum wirft nicht', invalidRefThrew === false);
eq('filterFreshItems: ungültiges Referenzdatum fällt auf neuesten Eintrag zurück', invalidRefCut && invalidRefCut.length, 1);
ok('filterFreshItems: ungültiges Referenzdatum behält neuen Eintrag', invalidRefCut && invalidRefCut.some((i) => i.date === '2026-12-30'));
let invalidAgeCut = null;
try { invalidAgeCut = filterFreshItems(freshnessItems, Number.NaN, '2026-12-30'); } catch { invalidAgeCut = 'throw'; }
ok('filterFreshItems: ungültiges Alter fällt auf Standard zurück', Array.isArray(invalidAgeCut) && invalidAgeCut.length === 1);

eq('parseBoundedInt: gültiger Wert wird übernommen', parseBoundedInt('12', 8, { min: 1, max: 50 }), 12);
eq('parseBoundedInt: Zahl ohne String wird akzeptiert', parseBoundedInt(5, 8, { min: 1, max: 50 }), 5);
eq('parseBoundedInt: Müll fällt auf Standard', parseBoundedInt('abc', 8, { min: 1, max: 50 }), 8);
eq('parseBoundedInt: undefined fällt auf Standard', parseBoundedInt(undefined, 64, { min: 1, max: 200 }), 64);
eq('parseBoundedInt: zu kleiner Wert wird geklemmt', parseBoundedInt('0', 8, { min: 1, max: 50 }), 1);
eq('parseBoundedInt: zu großer Wert wird geklemmt', parseBoundedInt('999', 8, { min: 1, max: 50 }), 50);
eq('parseBoundedInt: negative Werte werden geklemmt', parseBoundedInt('-4', 8, { min: 1, max: 50 }), 1);

const reuseItem = { title: 'Bundestag beschließt Haushalt', link: 'https://example.org/a', description: 'Der Bundestag hat den Haushalt beschlossen.' };
const prevAi = { id: 'a', title: reuseItem.title, summary: 'Der Bundestag hat den Haushalt beschlossen.', aiMode: 'workers-ai-rest', aiDraft: true, status: 'KI-Entwurf (quellenbasiert)', sources: [{ url: reuseItem.link, label: 'BT' }], tags: ['KI-Entwurf'] };
const prevMap = new Map();
prevMap.set(canonicalUrl(reuseItem.link), prevAi);
prevMap.set(normalizeTitle(cleanEntryTitle(reuseItem.title)), prevAi);
ok('findPreviousEntry: findet vorherige KI-Eintrag', findPreviousEntry({ sources: [{ url: reuseItem.link }], title: reuseItem.title }, prevMap) === prevAi);
ok('isAiEntry: erkennt KI-Entwurf', isAiEntry(prevAi) && !isAiEntry({ title: 'x' }));
ok('previousSummaryStillValid: gültige KI-Zusammenfassung wird akzeptiert', previousSummaryStillValid(reuseItem, prevAi));
const invalidPrev = { ...prevAi, summary: 'Der Bundestag hat den Haushalt beschlossen. Erfundene 99 Milliarden.' };
ok('previousSummaryStillValid: erfundene Zahl verwirft Wiederverwendung', !previousSummaryStillValid(reuseItem, invalidPrev));
const baseReuseEntry = { id: 'new', title: reuseItem.title, summary: reuseItem.title, status: 'Ohne KI (nur Titel)', sources: [{ url: reuseItem.link, label: 'BT' }], tags: ['Automatisch'] };
const reusedEntry = reusePreviousSummary(baseReuseEntry, prevMap, { requireAi: true, item: reuseItem });
ok('reusePreviousSummary: gültige KI-Zusammenfassung wird übernommen', reusedEntry.summary === prevAi.summary && reusedEntry.aiDraft === true);

// --- Aktualitätsmarkierung: firstSeenAt und Vergleichsstand --------------

const prevUpdate = '2026-12-30T14:02:37.959Z';
const latestSeen = '2026-12-30T17:02:09.877Z';
const earlierSeen = '2026-12-30T12:00:00.000Z';

eq('isBriefItemNew: späterer Zeitstempel ist neu', isBriefItemNew({ firstSeenAt: latestSeen }, prevUpdate), true);
eq('isBriefItemNew: gleicher Zeitpunkt ist nicht neu', isBriefItemNew({ firstSeenAt: prevUpdate }, prevUpdate), false);
eq('isBriefItemNew: älterer Zeitstempel ist alt', isBriefItemNew({ firstSeenAt: earlierSeen }, prevUpdate), false);
eq('isBriefItemNew: ohne firstSeenAt keine Markierung', isBriefItemNew({}, prevUpdate), false);
eq('isBriefItemNew: ohne Vergleichsstand keine Markierung', isBriefItemNew({ firstSeenAt: latestSeen }, null), false);
eq('isBriefItemNew: ungültiger Vergleichsstand keine Markierung', isBriefItemNew({ firstSeenAt: latestSeen }, 'kein Datum'), false);
eq('countBriefNew: zählt nur neue Einträge', countBriefNew([
  { id: 'a', firstSeenAt: latestSeen },
  { id: 'b', firstSeenAt: earlierSeen },
  { id: 'c' },
], prevUpdate), 1);
eq('formatBriefTimeBerlin: UTC wird deutsche Ortszeit', formatBriefTimeBerlin('2026-12-30T17:02:09.877Z'), '18:02 Uhr');
eq('formatBriefDateTimeBerlin: Datum und Uhrzeit', formatBriefDateTimeBerlin('2026-12-30T17:02:09.877Z'), '30.12.2026, 18:02 Uhr');
eq('formatBriefTimeBerlin: ungültiger Wert ist leer', formatBriefTimeBerlin('nope'), '');

// --- Update-Verlauf und Tagesgruppen --------------------------------------

const historyMeta = {
  updatedAt: '2026-12-30T17:02:09.877Z',
  previousUpdatedAt: '2026-12-30T14:02:37.959Z',
  updateHistory: [
    '2026-12-30T17:02:09.877Z',
    '2026-12-30T14:02:37.959Z',
    '2026-12-30T11:02:10.000Z',
    '2026-12-29T20:02:00.000Z',
  ],
};
const history = briefUpdateHistory(historyMeta);
eq('briefUpdateHistory: neueste zuerst', history[0], '2026-12-30T17:02:09.877Z');
eq('briefUpdateHistory: Reihenfolge und Anzahl', history.length, 4);
eq('briefUpdateHistory: Duplikate werden entfernt', briefUpdateHistory({ updateHistory: ['2026-12-30T17:02:09.877Z', '2026-12-30T17:02:09.877Z'] }).length, 1);
eq('briefUpdateHistory: Fallback auf Einzelstände', briefUpdateHistory({ updatedAt: '2026-12-30T17:02:09.877Z', previousUpdatedAt: '2026-12-30T14:02:37.959Z' }).length, 2);
eq('briefUpdateHistory: ungültige Werte raus', briefUpdateHistory({ updateHistory: ['kaputt', '2026-12-30T17:02:09.877Z'] }).length, 1);

eq('briefDayLabel: heute', briefDayLabel('2026-12-30', '2026-12-30'), 'Heute');
eq('briefDayLabel: gestern', briefDayLabel('2026-12-29', '2026-12-30'), 'Gestern');
ok('briefDayLabel: älter mit Wochentag', /^\w{2}, \d{2}\.\d{2}\.$/.test(briefDayLabel('2026-12-28', '2026-12-30')));

const groups = groupBriefUpdates(history, { today: '2026-12-30', latestIso: '2026-12-30T17:02:09.877Z' });
eq('groupBriefUpdates: zwei Tage', groups.length, 2);
eq('groupBriefUpdates: neueste Gruppe zuerst (heute)', groups[0].label, 'Heute');
eq('groupBriefUpdates: drei Einträge heute', groups[0].entries.length, 3);
eq('groupBriefUpdates: Zeiten innerhalb eines Tages aufsteigend', groups[0].entries.map((e) => e.time).join(','), '12:02,15:02,18:02');
ok('groupBriefUpdates: letzter Lauf als latest markiert', groups[0].entries.some((e) => e.latest && e.time === '18:02'));
eq('groupBriefUpdates: gestrige Gruppe', groups[1].label, 'Gestern');

// --- Politische Tragweite: Krieg/Außenpolitik vor Routinegesetzen -----------

const kriegsMeldung = {
  id: 'krieg',
  title: 'Liveblog zu US-Angriff: Bundesregierung nennt Angriff nicht mit dem Völkerrecht vereinbar',
  summary: 'Die Bundesregierung stellt die völkerrechtliche Legitimität des US-Angriffs auf Kuba infrage.',
  category: 'regierung',
  tags: ['ndr'],
  date: '2026-12-30',
  sources: [{ label: 'NDR', url: 'https://example.org/krieg', date: '2026-12-30' }],
};
const routineGesetz = {
  id: 'gesetz',
  title: 'Umsetzung der EU-Entwaldungsverordnung',
  summary: 'Die nationale Umsetzung der Verordnung ist in Kraft getreten.',
  category: 'gesetz',
  tags: ['Bundesregierung'],
  date: '2026-12-30',
  sources: [{ label: 'BReg', url: 'https://example.org/gesetz', date: '2026-12-30' }],
};

ok('politicalWeight: Kriegs- und Außenpolitik trägt hohe Zusatzpunkte', politicalWeight(kriegsMeldung) >= 28);
ok('politicalWeight: reine Gesetzesmeldung ohne Konflikt hat keinen Kriegsbonus', politicalWeight(routineGesetz) < 10);
ok('relevanceScore: Krieg/Außenpolitik schlägt Routinegesetz', relevanceScore(kriegsMeldung) > relevanceScore(routineGesetz));

const gewichteteSpitze = topEntries([routineGesetz, kriegsMeldung], 2);
eq('topEntries: Kriegs-/Außenpolitik-Meldung ist Top-Meldung', gewichteteSpitze[0].id, 'krieg');

// --- Satz-zu-Meldung-Abgleich für "Das Wichtigste" -------------------------

const zuordnung = matchSummarySentenceEntry(
  'Die Bundesregierung hält den US-Angriff auf Kuba für nicht mit dem Völkerrecht vereinbar.',
  [routineGesetz, kriegsMeldung]
);
ok('matchSummarySentenceEntry: findet die passende Meldung', zuordnung && zuordnung.entry.id === 'krieg');

const keyPointItems = [
  kriegsMeldung,
  routineGesetz,
  { id: 'rente', title: 'Private Altersvorsorge wird attraktiver', summary: 'Die Reform löst die Riester-Rente ab.', category: 'gesetz', tags: ['Bundesregierung'], date: '2026-12-30', sources: [{ label: 'BReg', url: 'https://example.org/rente', date: '2026-12-30' }] },
];
const keyPointSummary = {
  ai: true,
  sentences: [
    'Die Bundesregierung hält den US-Angriff auf Kuba für nicht mit dem Völkerrecht vereinbar.',
    'Die EU-Entwaldungsverordnung ist in Kraft.',
    'Die private Altersvorsorge wird reformiert.',
  ],
};
const keyPoints = composeBriefKeyPoints(keyPointItems, { daySummary: keyPointSummary });
ok('composeBriefKeyPoints: 3 bis 5 Punkte', keyPoints.length >= 3 && keyPoints.length <= 5);
ok('composeBriefKeyPoints: jeder Punkt verlinkt auf eine Meldung', keyPoints.every((p) => /^\/brief\/\d{4}-\d{2}-\d{2}\//.test(p.href)));
eq('composeBriefKeyPoints: wichtigster Punkt zuerst', keyPoints[0].id, 'krieg');

const keyPointsOhneAi = composeBriefKeyPoints(keyPointItems, { daySummary: null });
ok('composeBriefKeyPoints: ohne KI werden Titel zu verlinkten Punkten', keyPointsOhneAi.length >= 3 && keyPointsOhneAi.every((p) => p.text && p.href));

// Deduplizierung: Top-Meldung nicht in "Das Wichtigste"
const keyPointsMitLead = composeBriefKeyPoints(keyPointItems, { daySummary: keyPointSummary, leadId: 'krieg' });
ok('composeBriefKeyPoints: Lead wird nicht in Das Wichtigste wiederholt', !keyPointsMitLead.some((p) => p.id === 'krieg'));

if (failed) {

  console.error(`brief-core tests failed: ${failed}`);

  process.exit(1);

}


// --- Regression: Unsichere Kategorien nicht als Gesetz anzeigen ---
eq('classifyCategory: Reform allein ist keine sichere Gesetzeskategorie', classifyCategoryDetailed('Rentenreform geplant', 'Die Regierung plant eine Reform.').category, 'regierung');
eq('classifyCategory: generische Meldung bleibt Meldung', classifyCategoryDetailed('Wetterbericht', 'Sonne in Berlin.').category, 'meldung');
eq('effectiveCategory: gespeicherte Gesetz-Kategorie wird bei fehlendem Signal nicht übernommen', effectiveCategory({ title: 'A1', category: 'gesetz' }), 'meldung');
// --- Zusammenfassungs-Qualität: isValidBriefSummary ---

const validSummary = 'Der Bundestag hat den Haushalt beschlossen. Die Ausgaben steigen um 12 Milliarden Euro.';
eq('isValidBriefSummary: gültige Zusammenfassung', isValidBriefSummary(validSummary).ok, true);

const colonEnd = 'Der Sprecher teilte mit:';
eq('isValidBriefSummary: Ende mit Doppelpunkt', isValidBriefSummary(colonEnd).ok, false);
ok('isValidBriefSummary: Grund nennt Doppelpunkt', isValidBriefSummary(colonEnd).reason.includes('Doppelpunkt'));

const oneSentence = 'Der Bundestag hat beschlossen.';
eq('isValidBriefSummary: nur ein Satz', isValidBriefSummary(oneSentence).ok, false);
ok('isValidBriefSummary: Grund nennt Satzanzahl', isValidBriefSummary(oneSentence).reason.includes('Sätze'));

const metaOnly = 'Es wird berichtet, dass der Bundestag tagt.';
eq('isValidBriefSummary: Meta ohne Fakten', isValidBriefSummary(metaOnly).ok, false);
ok('isValidBriefSummary: Grund nennt keine Tatsache', isValidBriefSummary(metaOnly).reason.includes('Tatsache'));

const sprecherMit = 'Der Sprecher teilte mit, dass eine Sitzung stattfindet.';
eq('isValidBriefSummary: Sprecher teilt mit ohne Tatsache', isValidBriefSummary(sprecherMit).ok, false);

const nachAngaben = 'Nach Angaben der Bundesregierung wird beraten.';
eq('isValidBriefSummary: Nach Angaben ohne Tatsache', isValidBriefSummary(nachAngaben).ok, false);

const metaWithFact = 'Nach Angaben des Bundeskanzlers hat der Bundestag mit 78 Prozent zugestimmt.';
eq('isValidBriefSummary: Meta mit Zahl', isValidBriefSummary(metaWithFact).ok, true);

const metaWithInst = 'Der Sprecher teilte mit, dass der Bundesrat der Reform zugestimmt hat.';
eq('isValidBriefSummary: Meta mit Institution', isValidBriefSummary(metaWithInst).ok, true);

const liveblogItem = { title: 'Liveblog: Ukraine-Krieg', description: 'Minute für Minute alle Entwicklungen.' };
ok('isLiveblogEntry: erkennt Liveblog im Titel', isLiveblogEntry(liveblogItem));

const tickerItem = { title: 'Liveticker zur Bundestagswahl', description: 'Hier erfahren Sie alles.' };
ok('isLiveblogEntry: erkennt Liveticker im Titel', isLiveblogEntry(tickerItem));

const normalItem = { title: 'Bundestag beschließt Haushalt', description: 'Der Haushalt wurde beschlossen.' };
ok('isLiveblogEntry: normale Meldung nicht als Liveblog', !isLiveblogEntry(normalItem));

console.log('brief-core tests passed');

