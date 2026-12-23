#!/usr/bin/env node
import {
  parseRss,
  canonicalUrl,
  normalizeTitle,
  dedupeFeedItems,
  dedupeEntries,
  classifyCategory,
  relevanceScore,
  topEntries,
  limitEntriesPerDay,
  numbersAreGrounded,
  validateDailySummary,
  finalizeDailySummary,
  buildDailySummaryPrompt,
  hasCopiedSpan,
} from '../src/lib/brief-core.mjs';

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

// --- Kategorien / Relevanz ------------------------------------------------
eq('classifyCategory: Abstimmung', classifyCategory('Abstimmung über den Antrag', ''), 'abstimmung');
eq('classifyCategory: Beschluss zählt als Abstimmung', classifyCategory('Beschlussempfehlung des Ausschusses', ''), 'abstimmung');
eq('classifyCategory: Gesetz', classifyCategory('Gesetzentwurf zur Änderung', ''), 'gesetz');
eq('classifyCategory: Tagesordnung', classifyCategory('Tagesordnung der Sitzung', ''), 'debatte');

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

// --- Prompt / Kopier-Schutz ----------------------------------------------
const prompt = buildDailySummaryPrompt(dayItems);
ok('buildDailySummaryPrompt: enthält Tagesmeldungen', prompt.user.includes('Abstimmung: 78 Prozent') && prompt.user.includes('Das Gesetz wurde verabschiedet'));
ok('buildDailySummaryPrompt: nennt das Datum', prompt.user.includes('2026-12-23'));

ok('hasCopiedSpan: kopierte Passage erkannt',
  hasCopiedSpan('eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf', 'X eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf Y', 12));
ok('hasCopiedSpan: eigener Satz nicht erkannt',
  !hasCopiedSpan('Der Bundestag beriet über Haushalt und Verteidigung.', 'Der Bundestag hat am Mittwoch über den Haushalt beraten. Ein Beschluss steht noch aus.', 12));

if (failed) {
  console.error(`brief-core tests failed: ${failed}`);
  process.exit(1);
}
console.log('brief-core tests passed');
