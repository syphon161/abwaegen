import { dedupeFeedItems, dedupeEntries } from '../src/lib/brief-core.mjs';

let fail = 0;
const ok = (n, c) => { console.log((c ? 'ok - ' : 'FAIL - ') + n); if (!c) fail++; };

// 1) Wiederkehrendes Format, gleiche bereinigte Titel, verschiedene Tage/URLs
const episodes = [
  { title: '30.12.2026 | Politik kompakt', link: 'https://x.example/pk-3012', date: '2026-12-30' },
  { title: '29.12.2026 | Politik kompakt', link: 'https://x.example/pk-2912', date: '2026-12-29' },
];
const out1 = dedupeFeedItems(episodes);
ok('Feed: wiederkehrende Tagesausgaben bleiben getrennt', out1.length === 2);

// 2) Gleiche Meldung am selben Tag über zwei Quellen verschmilzt
const sameDay = [
  { title: 'Bundestag beschließt Haushalt', link: 'https://a.example/h', date: '2026-12-30' },
  { title: 'Bundestag beschließt Haushalt', link: 'https://b.example/h', date: '2026-12-30' },
];
ok('Feed: gleicher Titel+Tag, verschiedene URL verschmilzt', dedupeFeedItems(sameDay).length === 1);

// 3) Gleicher Artikel über kanonische URL auch bei leicht abweichendem Datum
const sameUrl = [
  { title: 'Gleiche Meldung', link: 'https://example.org/a', date: '2026-12-22' },
  { title: 'Gleiche Meldung', link: 'https://example.org/a?utm_medium=y', date: '2026-12-23' },
];
ok('Feed: gleiche kanonische URL verschmilzt trotz Datumsdifferenz', dedupeFeedItems(sameUrl).length === 1);

// 4) Fehlendes Datum blockiert das Zusammenführen nicht
const missingDate = [
  { title: 'Zeitloser Titel', link: 'https://a.example/t' },
  { title: 'Zeitloser Titel', link: 'https://b.example/t', date: '2026-12-30' },
];
ok('Feed: ein fehlendes Datum erlaubt Titel-Merge', dedupeFeedItems(missingDate).length === 1);

// 5) Storage-Dedupe über Archiv-Tage: gleiche Titel verschiedene Tage bleiben
const arch = dedupeEntries([
  { title: '30.12.2026 | Politik kompakt', date: '2026-12-30', sources: [{ url: 'https://x.example/pk-3012' }] },
  { title: '29.12.2026 | Politik kompakt', date: '2026-12-29', sources: [{ url: 'https://x.example/pk-2912' }] },
]);
ok('Entries: Archiv-Ausgaben verschiedener Tage bleiben getrennt', arch.length === 2);

// 6) Storage-Dedupe selber Tag führt Quellen zusammen
const sameDayEntries = dedupeEntries([
  { title: 'Meldung X', date: '2026-12-23', sources: [{ url: 'https://a.example/x' }] },
  { title: 'Meldung X', date: '2026-12-23', sources: [{ url: 'https://b.example/x' }] },
]);
ok('Entries: gleicher Tag verschmilzt und führt Quellen zusammen', sameDayEntries.length === 1 && sameDayEntries[0].sources.length === 2);

process.exit(fail ? 1 : 0);
