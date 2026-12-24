import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_SRC = path.join(ROOT, 'src/data/wahlen.json');
const OUT_DATA = path.join(ROOT, 'data/wahlen.json');
const TODAY = new Date().toISOString().slice(0, 10);

const BUNDESWAHLLEITER_TERMINE = 'https://www.bundeswahlleiterin.de/service/wahltermine.html';
const ABGEORDNETENWATCH_ELECTIONS = 'https://www.abgeordnetenwatch.de/api/v2/parliament-periods?type=election&sort_by=election_date&sort_direction=desc&range_end=100';

const STATES = [
  { key: 'baden-wuerttemberg', state: 'Baden-Württemberg', parliamentLabel: 'Baden-Württemberg', official: { label: 'Landeswahlleiterin Baden-Württemberg', url: 'https://im.baden-wuerttemberg.de/de/land-kommunen/lebendige-demokratie/wahlen/landtagswahl-2026' }, alt: { label: 'Landeswahlleiterin Baden-Württemberg', url: 'https://www.landtagswahl-bw.de/' } },
  { key: 'bayern', state: 'Bayern', parliamentLabel: 'Bayern', official: { label: 'Landeswahlleiter Bayern', url: 'https://www.statistik.bayern.de/wahlen/landtagswahlen/index.html' }, alt: { label: 'Bayerisches Landesamt für Statistik - Wahlen', url: 'https://www.statistik.bayern.de/wahlen/' } },
  { key: 'berlin', state: 'Berlin', parliamentLabel: 'Berlin', official: { label: 'Landeswahlleiterin Berlin', url: 'https://www.berlin.de/wahlen/' }, alt: { label: 'Landeswahlleiterin Berlin', url: 'https://www.wahlen-berlin.de/' } },
  { key: 'brandenburg', state: 'Brandenburg', parliamentLabel: 'Brandenburg', official: { label: 'Landeswahlleiter Brandenburg', url: 'https://wahlen.brandenburg.de/wahlen/de/' }, alt: { label: 'Landeswahlleiter Brandenburg', url: 'https://wahlen.brandenburg.de/' } },
  { key: 'bremen', state: 'Bremen', parliamentLabel: 'Bremen', official: { label: 'Landeswahlleiter Bremen', url: 'https://www.wahlen-bremen.de/' }, alt: { label: 'Landeswahlleiter Bremen', url: 'https://www.wahlen.bremen.de/' } },
  { key: 'hamburg', state: 'Hamburg', parliamentLabel: 'Hamburg', official: { label: 'Landeswahlleiterin Hamburg', url: 'https://www.wahlen-hamburg.de/' }, alt: { label: 'Statistisches Amt für Hamburg und Schleswig-Holstein - Wahlen', url: 'https://www.statistik-nord.de/wahlen/wahlen-in-hamburg' } },
  { key: 'hessen', state: 'Hessen', parliamentLabel: 'Hessen', official: { label: 'Landeswahlleiter Hessen', url: 'https://wahlen.hessen.de/' }, alt: { label: 'Landeswahlleiter Hessen', url: 'https://wahlergebnisse.hessen.de/' } },
  { key: 'mecklenburg-vorpommern', state: 'Mecklenburg-Vorpommern', parliamentLabel: 'Mecklenburg-Vorpommern', official: { label: 'Landeswahlleiterin Mecklenburg-Vorpommern', url: 'https://www.laiv-mv.de/Wahlen/' }, alt: { label: 'Landeswahlleiterin MV', url: 'https://www.laiv-mv.de/Wahlen/Landtagswahlen/' } },
  { key: 'niedersachsen', state: 'Niedersachsen', parliamentLabel: 'Niedersachsen', official: { label: 'Landeswahlleiterin Niedersachsen', url: 'https://landeswahlleiterin.niedersachsen.de/startseite/' }, alt: { label: 'Landeswahlleiterin Niedersachsen', url: 'https://landeswahlleiterin.niedersachsen.de/wahlen/landtagswahl/' } },
  { key: 'nordrhein-westfalen', state: 'Nordrhein-Westfalen', parliamentLabel: 'Nordrhein-Westfalen', official: { label: 'Landeswahlleiterin NRW', url: 'https://www.wahlergebnisse.nrw/' }, alt: { label: 'Ministerium des Innern NRW - Wahlen', url: 'https://www.im.nrw/themen/wahlen/wahlen/landtagswahlen' } },
  { key: 'rheinland-pfalz', state: 'Rheinland-Pfalz', parliamentLabel: 'Rheinland-Pfalz', official: { label: 'Landeswahlleiter Rheinland-Pfalz', url: 'https://www.wahlen.rlp.de/' }, alt: { label: 'Landeswahlleiter Rheinland-Pfalz', url: 'https://www.wahlen.rlp.de/landtagswahl' } },
  { key: 'saarland', state: 'Saarland', parliamentLabel: 'Saarland', official: { label: 'Landeswahlleiterin Saarland', url: 'https://www.saarland.de/landeswahlleiterin/wahlinformationen/landtagswahlen' }, alt: { label: 'Landeswahlleiterin Saarland', url: 'https://www.saarland.de/landeswahlleiterin/home' } },
  { key: 'sachsen', state: 'Sachsen', parliamentLabel: 'Sachsen', official: { label: 'Landeswahlleiter Sachsen', url: 'https://www.wahlen.sachsen.de/landtagswahl.html' }, alt: { label: 'Landeswahlleiter Sachsen', url: 'https://wahlen.sachsen.de/' } },
  { key: 'sachsen-anhalt', state: 'Sachsen-Anhalt', parliamentLabel: 'Sachsen-Anhalt', official: { label: 'Landeswahlleiterin Sachsen-Anhalt', url: 'https://wahlen.sachsen-anhalt.de/zu-den-wahlen/landtagswahl/' }, alt: { label: 'Landeswahlleiterin Sachsen-Anhalt', url: 'https://wahlergebnisse.sachsen-anhalt.de/' } },
  { key: 'schleswig-holstein', state: 'Schleswig-Holstein', parliamentLabel: 'Schleswig-Holstein', official: { label: 'Landeswahlleiter Schleswig-Holstein', url: 'https://www.schleswig-holstein.de/DE/landesregierung/themen/demokratie-gesellschaft/wahlen/Wahlen/Landtagswahl/landtagswahlen_node.html' }, alt: { label: 'Landeswahlleiter Schleswig-Holstein', url: 'https://www.schleswig-holstein.de/DE/landesregierung/themen/demokratie-gesellschaft/wahlen/wahlen_node.html' } },
  { key: 'thueringen', state: 'Thüringen', parliamentLabel: 'Thüringen', official: { label: 'Landeswahlleiter Thüringen', url: 'https://wahlen.thueringen.de/landtagswahlen/lw_informationen.asp' }, alt: { label: 'Landeswahlleiter Thüringen', url: 'https://wahlen.thueringen.de/' } },
];

function decodeHtml(s = '') {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&uuml;/g, 'ü').replace(/&Uuml;/g, 'Ü')
    .replace(/&ouml;/g, 'ö').replace(/&Ouml;/g, 'Ö')
    .replace(/&auml;/g, 'ä').replace(/&Auml;/g, 'Ä')
    .replace(/&szlig;/g, 'ß')
    .replace(/&#(\d+);/g, (_, n) => {
      const c = Number(n);
      return Number.isFinite(c) ? String.fromCodePoint(c) : _;
    })
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseGermanDate(text) {
  const m = String(text).match(/(\d{1,2})\.\s*(Januar|Februar|März|Maerz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s*(\d{4})/i);
  if (!m) return null;
  const months = { januar:'01', februar:'02', 'märz':'03', maerz:'03', april:'04', mai:'05', juni:'06', juli:'07', august:'08', september:'09', oktober:'10', november:'11', dezember:'12' };
  const day = String(m[1]).padStart(2, '0');
  const mon = months[m[2].toLowerCase()];
  const year = m[3];
  if (!mon) return null;
  return `${year}-${mon}-${day}`;
}

function normalize(s = '') {
  return String(s)
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function fetchText(url, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        'user-agent': 'abwaegen-fetch-wahlen/1.0 (+https://abwaegen.syphon161.workers.dev)'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

async function fetchJson(url, timeoutMs = 15000) {
  const text = await fetchText(url, timeoutMs);
  return JSON.parse(text);
}

function extractDatesNearKeywords(html, keywords) {
  const text = decodeHtml(html);
  const results = [];
  const lower = text.toLowerCase();
  for (const kw of keywords) {
    let idx = 0;
    const needle = kw.toLowerCase();
    while ((idx = lower.indexOf(needle, idx)) !== -1) {
      const window = text.slice(Math.max(0, idx - 120), idx + 280);
      const date = parseGermanDate(window);
      if (date) results.push({ date, keyword: kw, window });
      idx += needle.length;
    }
  }
  return results;
}

function pickNextDate(dates, today = TODAY) {
  const uniq = [...new Set(dates.filter(Boolean))].sort();
  const future = uniq.find((d) => d >= today);
  return future || uniq[uniq.length - 1] || null;
}

async function loadOld() {
  for (const p of [OUT_SRC, OUT_DATA]) {
    try {
      const raw = await fs.readFile(p, 'utf8');
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.items) && data.items.length > 0) return data;
    } catch {
      // ignore
    }
  }
  // Seed from existing repo data so known official dates are not lost on first run
  try {
    const elections = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/elections.json'), 'utf8'));
    const landtags = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/landtagswahlen.json'), 'utf8'));
    const items = [];
    const btw = Array.isArray(elections) ? elections.find((e) => String(e.id||'').includes('btw')) : null;
    if (btw) items.push({ id: 'bundestagswahl-naechste', type: 'bundestag', name: 'Nächste Bundestagswahl', level: 'Bund', state: null, date: (btw.date && btw.date >= TODAY) ? btw.date : null, status: 'Aus bestehender Datei übernommen (bitte prüfen)', source: btw.source || { label: 'Bundeswahlleiterin', url: 'https://www.bundeswahlleiterin.de/' }, notes: 'Seed aus src/data/elections.json' });
    const keyMap = {'Baden-Württemberg':'baden-wuerttemberg','Bayern':'bayern','Berlin':'berlin','Brandenburg':'brandenburg','Bremen':'bremen','Hamburg':'hamburg','Hessen':'hessen','Mecklenburg-Vorpommern':'mecklenburg-vorpommern','Niedersachsen':'niedersachsen','Nordrhein-Westfalen':'nordrhein-westfalen','Rheinland-Pfalz':'rheinland-pfalz','Saarland':'saarland','Sachsen':'sachsen','Sachsen-Anhalt':'sachsen-anhalt','Schleswig-Holstein':'schleswig-holstein','Thüringen':'thueringen'};
    for (const lt of (Array.isArray(landtags) ? landtags : [])) {
      const key = keyMap[lt.state] || normalize(lt.state).replace(/ /g,'-');
      items.push({ id: 'landtag-' + key, type: 'landtag', name: 'Landtagswahl ' + lt.state, level: 'Land', state: lt.state, date: lt.date || null, status: lt.date ? 'Aus bestehender Datei übernommen (bitte prüfen)' : 'Termin offen', source: { label: lt.sourceLabel || 'Landeswahlleiter', url: lt.sourceUrl || '' }, notes: 'Seed aus src/data/landtagswahlen.json' });
    }
    return { fetchedAt: null, sources: [], items };
  } catch {}
  return { fetchedAt: null, sources: [], items: [] };
}

async function fetchAbgeordnetenwatch() {
  const fetchedAt = new Date().toISOString();
  try {
    const json = await fetchJson(ABGEORDNETENWATCH_ELECTIONS, 20000);
    const items = Array.isArray(json?.data) ? json.data : [];
    return {
      ok: true,
      fetchedAt,
      source: { label: 'abgeordnetenwatch.de API (parliament-periods, type=election)', url: ABGEORDNETENWATCH_ELECTIONS },
      items
    };
  } catch (e) {
    return { ok: false, fetchedAt, source: { label: 'abgeordnetenwatch.de API (parliament-periods, type=election)', url: ABGEORDNETENWATCH_ELECTIONS }, error: String(e?.message || e) };
  }
}

function pickAwDate(awItems, stateName) {
  const nState = normalize(stateName);
  const matches = (awItems || []).filter((e) => {
    const parliament = normalize(e?.parliament?.label || '');
    const label = normalize(e?.label || '');
    if (nState === 'sachsen') {
      return parliament === 'sachsen' || (label.includes('sachsen') && !label.includes('sachsen anhalt'));
    }
    if (nState === 'baden wuerttemberg') {
      return parliament.includes('baden wuerttemberg') || label.includes('baden wuerttemberg');
    }
    return parliament === nState || label.includes(nState);
  });
  const dates = matches.map((m) => m?.election_date).filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  // Prefer next future date; otherwise latest known past date (last election)
  const next = dates.find((d) => d >= TODAY) || dates[dates.length - 1] || null;
  const match = matches.find((m) => m?.election_date === next) || null;
  return { date: next, match };
}

async function fetchBundestagTermine() {
  const fetchedAt = new Date().toISOString();
  try {
    const html = await fetchText(BUNDESWAHLLEITER_TERMINE, 20000);
    const text = decodeHtml(html);
    // Look for Bundestag election mentions
    const dates = [];
    const re = /Bundestagswahl[^.]*?(d{1,2}.s*(?:Januar|Februar|März|Maerz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)s*d{4})/gi;
    let m;
    while ((m = re.exec(text)) !== null) {
      const d = parseGermanDate(m[0]);
      if (d) dates.push(d);
    }
    // fallback: any date near "Bundestagswahl"
    if (dates.length === 0) {
      for (const r of extractDatesNearKeywords(html, ['Bundestagswahl'])) dates.push(r.date);
    }
    return { ok: true, fetchedAt, source: { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE }, dates: [...new Set(dates)].sort(), textSnippet: text.slice(0, 500) };
  } catch (e) {
    return { ok: false, fetchedAt, source: { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE }, error: String(e?.message || e) };
  }
}

async function fetchStateDate(state) {
  const fetchedAt = new Date().toISOString();
  const attempts = [state.official, state.alt].filter(Boolean);
  for (const src of attempts) {
    try {
      const html = await fetchText(src.url, 15000);
      const keywords = [
        'Landtagswahl',
        `Landtagswahl in ${state.state}`,
        `Wahl zum Landtag`,
        'Abgeordnetenhauswahl',
        'Bürgerschaftswahl',
        'Buergerschaftswahl'
      ];
      const found = extractDatesNearKeywords(html, keywords);
      const dates = [...new Set(found.map((x) => x.date))].sort();
      const next = pickNextDate(dates);
      if (next) {
        return { ok: true, fetchedAt, source: { label: src.label, url: src.url }, date: next, allDates: dates };
      }
      // page reachable but no date found
      return { ok: true, fetchedAt, source: { label: src.label, url: src.url }, date: null, allDates: dates, note: 'Seite erreichbar, aber kein Landtagswahltermin maschinell erkannt.' };
    } catch (e) {
      // try next source
      if (src === attempts[attempts.length - 1]) {
        return { ok: false, fetchedAt, source: { label: src.label, url: src.url }, error: String(e?.message || e) };
      }
    }
  }
  return { ok: false, fetchedAt, source: state.official, error: 'Keine Quelle erreichbar' };
}

function makeItem(base, prev) {
  // preserve previous known-good date only when we have no new date and same identity
  if (!base.date && prev?.date) {
    return { ...base, date: prev.date, status: base.status || prev.status || 'Termin unbestätigt', notes: (base.notes ? base.notes + ' ' : '') + 'Kein neuer Termin gefunden; vorheriger Eintrag beibehalten (bitte prüfen).' };
  }
  return base;
}

async function main() {
  const old = await loadOld();
  const prevById = new Map((old.items || []).map((x) => [x.id, x]));

  const [aw, btwTermine, ...stateResults] = await Promise.all([
    fetchAbgeordnetenwatch(),
    fetchBundestagTermine(),
    ...STATES.map((s) => fetchStateDate(s))
  ]);

  if (aw.ok) console.log(`[fetch-wahlen] Abgeordnetenwatch: ${aw.items.length} Einträge geladen.`);
  else console.warn('[fetch-wahlen] Warnung: Abgeordnetenwatch nicht erreichbar:', aw.error || 'unbekannt');
  if (btwTermine.ok) console.log(`[fetch-wahlen] Bundeswahlleiterin: ${btwTermine.dates.length} Bundestagswahl-Termin(e) erkannt.`);
  else console.warn('[fetch-wahlen] Warnung: Bundeswahlleiterin-Wahltermine nicht erreichbar:', btwTermine.error || 'unbekannt');

  const sources = [
    { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE, fetchedAt: btwTermine.fetchedAt, ok: btwTermine.ok, error: btwTermine.error || null },
    { label: aw.source.label, url: aw.source.url, fetchedAt: aw.fetchedAt, ok: aw.ok, error: aw.error || null },
  ];

  const items = [];

  // Bundestag
  {
    const prev = prevById.get('bundestagswahl-naechste');
    const awBundestag = (aw.items || []).filter((e) => normalize(e?.parliament?.label || '').includes('deutscher bundestag'));
    const awDates = awBundestag.map((e) => e?.election_date).filter((d) => typeof d === 'string' && /^d{4}-d{2}-d{2}$/.test(d)).sort();
    const awNext = awDates.find((d) => d >= TODAY) || null;
    const officialNext = pickNextDate((btwTermine.dates || []).filter((d) => d >= TODAY), TODAY);
    const prevDate = prev?.date || null;
    const isFutureDate = (d) => typeof d === 'string' && d >= TODAY;
    let chosenDate = null;
    let chosenSource = null;
    if (isFutureDate(officialNext)) { chosenDate = officialNext; chosenSource = { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE }; }
    else if (isFutureDate(awNext)) { chosenDate = awNext; chosenSource = { label: 'abgeordnetenwatch.de API (Wahltermin) / bitte offiziell prüfen', url: ABGEORDNETENWATCH_ELECTIONS }; }
    else if (isFutureDate(prevDate)) { chosenDate = prevDate; chosenSource = prev?.source || { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE }; }
    else { chosenDate = null; chosenSource = { label: 'Bundeswahlleiterin - Wahltermine', url: BUNDESWAHLLEITER_TERMINE }; }
    const status = chosenDate
      ? (chosenDate >= TODAY ? (officialNext ? 'Termin laut Bundeswahlleiterin' : 'Termin aus API (offiziell prüfen)') : 'Letzte bekannte Wahl (kein zukünftiger Termin bestätigt)')
      : 'Termin offen';
    const base = {
      id: 'bundestagswahl-naechste',
      type: 'bundestag',
      name: chosenDate ? `Nächste Bundestagswahl (${chosenDate.slice(0,4)})` : 'Nächste Bundestagswahl',
      level: 'Bund',
      state: null,
      date: chosenDate,
      status,
      source: chosenSource,
      fetchedAt: new Date().toISOString(),
      notes: !officialNext && awNext ? 'Datum aus abgeordnetenwatch.de API übernommen; offizielle Bestätigung durch Bundeswahlleiterin prüfen.' : (!chosenDate ? 'Kein bestätigter Termin gefunden. Quelle prüfen.' : 'Termin nur aus offiziellen/angegebenen Quellen übernehmen.')
    };
    items.push(makeItem(base, prev));
  }

  // 16 Landtage
  for (let i = 0; i < STATES.length; i++) {
    const st = STATES[i];
    const sr = stateResults[i];
    sources.push({ label: sr.source?.label || st.official.label, url: sr.source?.url || st.official.url, fetchedAt: sr.fetchedAt, ok: sr.ok, error: sr.error || sr.note || null });

    const prev = prevById.get(`landtag-${st.key}`);
    const awPick = pickAwDate(aw.ok ? aw.items : [], st.state);
    const officialDate = sr.ok ? sr.date : null;
    const prevDate = prev?.date || null;

    const isFutureDate = (d) => typeof d === 'string' && d >= TODAY;
    // Priority: official future > AW future > previous future > official any > previous any > AW any
    let chosenDate = null;
    let chosenSource = null;
    if (isFutureDate(officialDate)) { chosenDate = officialDate; chosenSource = { label: sr.source.label, url: sr.source.url }; }
    else if (isFutureDate(awPick.date)) { chosenDate = awPick.date; chosenSource = { label: 'abgeordnetenwatch.de API (Wahltermin) / bitte offiziell prüfen', url: ABGEORDNETENWATCH_ELECTIONS }; }
    else if (isFutureDate(prevDate)) { chosenDate = prevDate; chosenSource = prev?.source || st.official; }
    else if (officialDate) { chosenDate = officialDate; chosenSource = { label: sr.source.label, url: sr.source.url }; }
    else if (prevDate) { chosenDate = prevDate; chosenSource = prev?.source || st.official; }
    else if (awPick.date) { chosenDate = awPick.date; chosenSource = { label: 'abgeordnetenwatch.de API (Wahltermin) / bitte offiziell prüfen', url: ABGEORDNETENWATCH_ELECTIONS }; }
    else { chosenDate = null; chosenSource = sr.source ? { label: sr.source.label, url: sr.source.url } : (prev?.source || st.official); }

    const isFuture = chosenDate && chosenDate >= TODAY;
    const isPast = chosenDate && chosenDate < TODAY;
    const base = {
      id: `landtag-${st.key}`,
      type: 'landtag',
      name: `Landtagswahl ${st.state}`,
      level: 'Land',
      state: st.state,
      date: chosenDate,
      status: isFuture
        ? (officialDate ? 'Termin laut offizieller Quelle / Quellenlage' : 'Termin aus API (offiziell prüfen)')
        : (isPast ? 'Letzte bekannte Wahl (kein zukünftiger Termin bestätigt)' : 'Termin offen'),
      source: chosenSource,
      fetchedAt: new Date().toISOString(),
      notes: isFuture && !officialDate && awPick.date
        ? 'Datum aus abgeordnetenwatch.de API übernommen; offizielle Landeswahlleiter-Quelle prüfen.'
        : (isPast ? 'Vergangenes Datum als letzte bekannte Wahl gespeichert. Nächster Termin bitte über offizielle Landeswahlleiter-Quelle prüfen.' : (!chosenDate ? 'Kein Termin gefunden; Quelle manuell prüfen.' : (sr.note || '')))
    };
    items.push(makeItem(base, prev));
  }

  // Sort: future first (ascending), then unknown, then past (descending)
  items.sort((a, b) => {
    const da = a.date || null;
    const db = b.date || null;
    const rank = (d) => !d ? 1 : (d >= TODAY ? 0 : 2);
    const ra = rank(da), rb = rank(db);
    if (ra !== rb) return ra - rb;
    if (!da && !db) return (a.name || '').localeCompare(b.name || '');
    if (ra === 2) return String(db).localeCompare(String(da)); // past desc
    return String(da).localeCompare(String(db)); // future asc
  });

  const out = {
    fetchedAt: new Date().toISOString(),
    timezone: 'Europe/Berlin',
    sources,
    items
  };

  // Minimal sanity check
  const bundestag = out.items.find((x) => x.type === 'bundestag');
  const landtage = out.items.filter((x) => x.type === 'landtag');
  if (!bundestag || landtage.length !== 16) {
    throw new Error(`Ungültiges Ergebnis: Bundestag=${!!bundestag}, Landtage=${landtage.length}`);
  }
  const missingDates = out.items.filter((x) => !x.date).map((x) => x.name);
  if (missingDates.length > 0) {
    console.warn('[fetch-wahlen] Warnung: Einträge ohne Datum:', missingDates.join(', '));
  }

  await fs.mkdir(path.dirname(OUT_SRC), { recursive: true });
  await fs.mkdir(path.dirname(OUT_DATA), { recursive: true });
  const json = JSON.stringify(out, null, 2) + '\n';
  await fs.writeFile(OUT_SRC, json, 'utf8');
  await fs.writeFile(OUT_DATA, json, 'utf8');
  console.log(`[fetch-wahlen] OK: ${out.items.length} Einträge geschrieben / src/data/wahlen.json + data/wahlen.json`);
  for (const it of out.items) console.log(` - ${it.date || 'OFFEN'} | ${it.name} | ${it.source?.label || ''}`);
}

main().catch(async (e) => {
  console.warn('[fetch-wahlen] WARNUNG: Aktualisierung fehlgeschlagen, behalte alte Datei.', e?.message || e);
  try {
    const old = await loadOld();
    if (old && Array.isArray(old.items) && old.items.length > 0) {
      console.warn('[fetch-wahlen] Alte Datei bleibt erhalten.');
      process.exit(0);
    }
  } catch {}
  process.exit(1);
});
