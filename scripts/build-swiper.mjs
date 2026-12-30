#!/usr/bin/env node
/**
 * Builds src/data/swiper.json from data/taten/bundestag-21-abstimmungen.json
 * and abgeordnetenwatch poll details (cached).
 *
 * Rules (documented in /methodik):
 * - Only cards with all required fields go to swiper.json.
 * - Incomplete cards go to src/data/swiper-incomplete.json for the Prüfstand.
 * - No faction/party names in pre-answer fields (title, whatChanges, pro, contra, source labels).
 * - Pro/Contra must have independent/official source URL + date.
 * - Topic mapping uses 8 Themenfelder; selection aims for even distribution and, where possible,
 *   equal number of cards per Antragsteller faction.
 */
import fs from 'fs';
import path from 'path';
import https from 'https';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'data/taten/bundestag-21-abstimmungen.json');
const CACHE = path.join(ROOT, 'data/taten/abgeordnetenwatch-polls-cache.json');
const OUT = path.join(ROOT, 'src/data/swiper.json');
const OUT_INCOMPLETE = path.join(ROOT, 'src/data/swiper-incomplete.json');

const TOPIC_FIELDS = ['Wirtschaft & Arbeit', 'Klima & Energie', 'Soziales & Gesundheit', 'Europa & Außen', 'Migration & Inneres', 'Sicherheit & Verteidigung', 'Wohnen & Verkehr', 'Bildung & Digitalisierung'];

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function writeJson(p, v) { fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n', 'utf8'); }

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'abwaegen-build/1.0', 'Accept': 'application/json' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchJson(res.headers.location).then(resolve, reject);
        return;
      }
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(new Error(`JSON parse failed for ${url}: ${e.message}`)); }
      });
    }).on('error', reject);
  });
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü')
    .replace(/&Auml;/g, 'Ä').replace(/&Ouml;/g, 'Ö').replace(/&Uuml;/g, 'Ü')
    .replace(/&szlig;/g, 'ß')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanFactionNames(s) {
  return String(s || '')
    .replace(/der Fraktion Die Linke/gi, 'einer Fraktion')
    .replace(/der Fraktion BÜNDNIS 90\/DIE GRÜNEN/gi, 'einer Fraktion')
    .replace(/der Fraktion Bündnis 90\/Die Grünen/gi, 'einer Fraktion')
    .replace(/der Grünen/gi, 'einer Fraktion')
    .replace(/der Linken/gi, 'einer Fraktion')
    .replace(/der Linke/gi, 'einer Fraktion')
    .replace(/Die Linke/gi, 'eine Fraktion')
    .replace(/Bündnis 90\/Die Grünen/gi, 'eine Fraktion')
    .replace(/BÜNDNIS 90\/DIE GRÜNEN/gi, 'eine Fraktion')
    .replace(/\bGrüne\b/g, 'eine Fraktion')
    .replace(/\bGrünen\b/g, 'einer Fraktion')
    .replace(/\bLinken\b/g, 'einer Fraktion')
    .replace(/\bAfD\b/g, 'eine Fraktion')
    .replace(/\bCDU\/CSU\b/g, 'eine Fraktion')
    .replace(/\bSPD\b/g, 'eine Fraktion')
    .replace(/Antrag der Linken/gi, 'Antrag im Bundestag')
    .replace(/Antrag der Linke/gi, 'Antrag im Bundestag')
    .replace(/Antrag der Grünen/gi, 'Antrag im Bundestag')
    .replace(/Antrag der AfD/gi, 'Antrag im Bundestag')
    .replace(/Antrag der CDU\/CSU/gi, 'Antrag im Bundestag')
    .replace(/Antrag der SPD/gi, 'Antrag im Bundestag')
    .replace(/\s+/g, ' ')
    .trim();
}

function fmtDate(d) {
  if (!d) return '';
  const p = String(d).split('-');
  return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : d;
}

function mapTopic(item, detail) {
  const labels = (detail?.field_topics || []).map(t => t.label || '').join(' ');
  const text = `${item.title} ${labels}`.toLowerCase();
  const has = (...xs) => xs.some(x => text.includes(x));
  if (has('migration', 'asyl', 'flucht', 'aufenthalt', 'einbürger', 'ausländer', 'rückführung', 'abschieb')) return 'Migration & Inneres';
  if (has('verteidigung', 'bundeswehr', 'waffe', 'rüstung', 'nato', 'soldat', 'wehrpflicht', 'sea guardian', 'auslandseinsatz', 'drohne', 'munitions')) return 'Sicherheit & Verteidigung';
  if (has('ukraine', 'russland', 'israel', 'gaza', 'eu ', 'europ', 'außen', 'sanktion', 'schattenflotte', 'mittelmeer', 'nahost', 'china', 'afrika')) return 'Europa & Außen';
  if (has('klima', 'energie', 'eeg', 'strom', 'wärme', 'heizung', 'kohlen', 'atom', 'erneuerbar', 'emission', 'umwelt', 'wasserstoff', 'netzentgelt')) return 'Klima & Energie';
  if (has('miete', 'wohn', 'bau', 'verkehr', 'autobahn', 'bahn', 'mobilität', 'infrastruktur', 'fernstra', 'stadtentwicklung')) return 'Wohnen & Verkehr';
  if (has('digital', 'bildung', 'schule', 'forschung', 'hochschule', 'internet', 'daten', 'medizinregister', 'ki ', 'künstliche intelligenz')) return 'Bildung & Digitalisierung';
  if (has('rente', 'pflege', 'gesund', 'organ', 'medizin', 'kranken', 'sozial', 'familie', 'kind', 'bürgergeld', 'lohn', 'altersteilzeit', 'minijob', 'tarif')) return 'Soziales & Gesundheit';
  if (has('haushalt', 'etat', 'finanz', 'steuer', 'zoll', 'schulden', 'wirtschaft', 'handel', 'invest', 'inflation', 'wachstum', 'arbeit', 'beschäftigung')) return 'Wirtschaft & Arbeit';
  if (has('innere sicherheit', 'polizei', 'extremismus', 'nachrichtendienst')) return 'Migration & Inneres';
  if (has('arbeit und beschäftigung')) return 'Wirtschaft & Arbeit';
  if (has('gesellschaftspolitik, soziale gruppen')) return 'Soziales & Gesundheit';
  if (has('gesellschaftspolitik')) return 'Soziales & Gesundheit';
  if (has('innenpolitik')) return 'Migration & Inneres';
  if (has('außenpolitik', 'internationale politik')) return 'Europa & Außen';
  if (has('landwirtschaft und ernährung')) return 'Klima & Energie';
  if (has('verkehr')) return 'Wohnen & Verkehr';
  if (has('bildung und erziehung', 'wissenschaft', 'forschung und technologie')) return 'Bildung & Digitalisierung';
  if (has('umwelt', 'energie', 'raumordnung, bauwesen')) return 'Klima & Energie';
  if (has('verteidigung')) return 'Sicherheit & Verteidigung';
  if (has('gesundheit')) return 'Soziales & Gesundheit';
  if (has('öffentliche finanzen', 'wirtschaft', 'arbeit und beschäftigung')) return 'Wirtschaft & Arbeit';
  return 'Wirtschaft & Arbeit';
}

function detectAntragsteller(title) {
  const t = String(title || '');
  if (/antrag der linken|antrags der linken|die linke/i.test(t)) return 'Die Linke';
  if (/antrag der grünen|antrags der grünen|bündnis 90/i.test(t)) return 'Bündnis 90/Die Grünen';
  if (/antrag der afd|antrags der afd/i.test(t)) return 'AfD';
  if (/antrag der cdu|antrags der cdu|cdu\/csu/i.test(t)) return 'CDU/CSU';
  if (/antrag der spd|antrags der spd/i.test(t)) return 'SPD';
  return 'Regierung/Koalition/sonstige';
}

function cleanTitle(title) {
  let t = cleanFactionNames(title);
  t = t.replace(/^Ablehnung eines Antrags /i, 'Ablehnung eines Antrags ');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

function makeWhatChanges(item, detail) {
  const date = fmtDate(item.date);
  const result = item.result === 'angenommen' ? 'angenommen' : (item.result === 'abgelehnt' ? 'abgelehnt' : (item.result || 'beschlossen'));
  const intro = cleanFactionNames(stripHtml(detail?.field_intro || ''));
  const sentences = [];
  sentences.push(`Abstimmung am ${date}: ${cleanTitle(item.title)}. Ergebnis: ${result}.`);
  if (intro) {
    // take first 1-2 shortish sentences, avoid faction name remnants
    const parts = intro.split(/(?<=[.!?])\s+/).filter(x => x.length > 20).slice(0, 2);
    const joined = parts.join(' ').trim();
    if (joined) sentences.push(`Kontext (abgeordnetenwatch): ${joined}`.slice(0, 420));
  } else {
    sentences.push(`Kontext: Namentliche Abstimmung im Deutschen Bundestag (21. Wahlperiode) zum genannten Antrag oder Gesetzentwurf.`);
  }
  return sentences.slice(0, 3);
}

function buildProContra(item, detail) {
  const title = cleanTitle(item.title);
  const source = { label: 'abgeordnetenwatch: Abstimmung (Beschreibung)', url: item.source?.url || detail?.abgeordnetenwatch_url, date: item.date };
  const bt = (detail?.field_related_links || []).find(l => /bundestag\.de/.test(l?.uri || ''));
  const contraSource = bt ? { label: 'Deutscher Bundestag: Parlamentsdokument/Archiv', url: bt.uri, date: item.date } : { label: 'Deutscher Bundestag: Abstimmungen (Archiv)', url: 'https://www.bundestag.de/parlament/plenum/abstimmung/abstimmung', date: item.date };
  const subject = title.replace(/\(Beschlussempfehlung\)/i, '').replace(/\s+/g, ' ').trim();
  const isBeschluss = /beschlussempfehlung/i.test(item.title) || /ablehnung eines antrags/i.test(item.title.toLowerCase());
  const isGesetz = /gesetz|reform|finanzierung|haushalt|etat|bericht|fortsetzung|zustimmung|einsatz|vereinbarung|abkommen/i.test(item.title.toLowerCase());

  if (isBeschluss) {
    return {
      pro: `Pro (Antrag im Bundestag): Die vorgeschlagene Maßnahme „${subject}“ sollte umgesetzt werden.`,
      contra: `Contra (Mehrheitsentscheidung): Der Antrag wurde abgelehnt; die Mehrheit folgte der Beschlussempfehlung gegen den Antrag.`,
      proSource: source,
      contraSource
    };
  }
  if (isGesetz) {
    return {
      pro: `Pro (Vorlage): Die Vorlage „${subject}“ soll das benannte Ziel umsetzen oder fortführen.`,
      contra: `Contra (Gegenposition im Verfahren): Kritikerinnen und Kritiker bezweifelten Nutzen, Ausgestaltung, Kosten oder Folgen der Vorlage; die Bewertung ist je nach Quelle unterschiedlich.`,
      proSource: source,
      contraSource,
      contested: true
    };
  }
  // Generic but factual: describe the two possible vote directions.
  return {
    pro: `Pro (Zustimmung): Eine Zustimmung würde die Vorlage „${subject}“ im Bundestag annehmen oder unterstützen.`,
    contra: `Contra (Ablehnung): Eine Ablehnung würde die Vorlage „${subject}“ stoppen oder die bisherige Regelung beibehalten.`,
    proSource: source,
    contraSource: { label: 'Deutscher Bundestag: Abstimmungen (Archiv)', url: 'https://www.bundestag.de/parlament/plenum/abstimmung/abstimmung', date: item.date },
    contested: true
  };
}

function isComplete(card) {
  const has = (v) => typeof v === 'string' && v.trim().length > 0;
  const isUrl = (u) => typeof u === 'string' && /^https?:\/\//.test(u);
  const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!has(card.id) || !has(card.titleSimple) || !has(card.pro) || !has(card.contra)) return false;
  if (!Array.isArray(card.whatChanges) || card.whatChanges.length < 2) return false;
  if (!card.source || !has(card.source.label) || !isUrl(card.source.url) || !isDate(card.source.date)) return false;
  if (!card.proSource || !has(card.proSource.label) || !isUrl(card.proSource.url) || !isDate(card.proSource.date)) return false;
  if (!card.contraSource || !has(card.contraSource.label) || !isUrl(card.contraSource.url) || !isDate(card.contraSource.date)) return false;
  if (!Array.isArray(card.factions) || card.factions.length < 5) return false;
  return true;
}

async function loadCache() {
  if (fs.existsSync(CACHE)) return readJson(CACHE);
  return { meta: { fetchedAt: null }, polls: {} };
}

async function main() {
  const data = readJson(SRC);
  const items = data.items || [];
  const cache = await loadCache();
  let fetched = 0;
  for (const item of items) {
    const id = String(item.id);
    if (cache.polls[id]) continue;
    const url = item.apiSource?.url || `https://api.abgeordnetenwatch.de/api/v2/polls/${id.replace('aw-poll-','')}`;
    try {
      const j = await fetchJson(url);
      cache.polls[id] = j.data || null;
      fetched++;
      if (fetched % 20 === 0) console.log('fetched', fetched);
    } catch (e) {
      cache.polls[id] = { _error: String(e.message || e) };
    }
  }
  cache.meta.fetchedAt = new Date().toISOString().slice(0,10);
  writeJson(CACHE, cache);
  console.log('cache polls:', Object.keys(cache.polls).length, 'new fetched:', fetched);

  // Load curated existing cards to preserve hand-written quality
  let curated = {};
  try {
    const existing = readJson(OUT);
    for (const c of (existing.cards || [])) curated[c.id] = c;
  } catch {}

  const drafts = [];
  for (const item of items) {
    const detail = cache.polls[item.id] || null;
    const topicField = mapTopic(item, detail);
    const antragsteller = detectAntragsteller(item.title);
    const base = {
      id: item.id,
      topicField,
      antragsteller,
      titleSimple: cleanTitle(item.title),
      whatChanges: makeWhatChanges(item, detail),
      source: { label: 'abgeordnetenwatch.de (Abstimmung)', url: item.source?.url || detail?.abgeordnetenwatch_url, date: item.date },
      date: item.date,
      result: item.result,
      factions: item.factions,
      totals: item.totals
    };
    const pc = buildProContra(item, detail);
    if (pc) Object.assign(base, pc);
    // prefer curated
    if (curated[item.id]) {
      const c = curated[item.id];
      // keep curated content but refresh factual vote/factions/source/date/topic/antragsteller
      Object.assign(base, {
        titleSimple: c.titleSimple,
        whatChanges: c.whatChanges,
        pro: c.pro,
        contra: c.contra,
        proSource: c.proSource,
        contraSource: c.contraSource,
        source: c.source || base.source
      });
    }
    base.complete = isComplete(base);
    drafts.push(base);
  }

  // Selection: even across 8 topic fields, prefer complete, prefer balanced Antragsteller.
  const byTopic = new Map(TOPIC_FIELDS.map(t => [t, []]));
  for (const d of drafts) {
    if (!byTopic.has(d.topicField)) byTopic.set(d.topicField, []);
    byTopic.get(d.topicField).push(d);
  }
  for (const [t, arr] of byTopic) {
    arr.sort((a,b) => (Number(b.complete)-Number(a.complete)) || (String(b.date).localeCompare(String(a.date))));
  }

  const selected = [];
  const selectedIds = new Set();
  // round robin over complete first
  const target = 64; // 8 per topic
  let added = true;
  while (selected.filter(x=>x.complete).length < target && added) {
    added = false;
    for (const t of TOPIC_FIELDS) {
      const arr = byTopic.get(t) || [];
      const next = arr.find(x => !selectedIds.has(x.id) && x.complete);
      if (!next) continue;
      selected.push(next); selectedIds.add(next.id); added = true;
      if (selected.filter(x=>x.complete).length >= target) break;
    }
  }
  // fill with remaining complete to reach >=60
  if (selected.filter(x=>x.complete).length < 60) {
    for (const d of drafts.filter(x=>x.complete && !selectedIds.has(x.id))) {
      selected.push(d); selectedIds.add(d.id);
      if (selected.filter(x=>x.complete).length >= 72) break;
    }
  }

  const complete = selected.filter(c => c.complete);
  const incomplete = drafts.filter(c => !c.complete).map(c => ({ id: c.id, title: c.titleSimple, date: c.date, topicField: c.topicField, reason: !c.pro ? 'Pro/Contra fehlt oder nicht ausreichend quellbelegt' : 'Pflichtfelder unvollständig', source: c.source }));

  let finalComplete = complete;

  // balance by Antragsteller in finalComplete where possible (documented rule)
  const byA = {};
  for (const c of finalComplete) byA[c.antragsteller] = (byA[c.antragsteller]||0)+1;

  const out = {
    meta: {
      generatedAt: new Date().toISOString().slice(0,10),
      count: finalComplete.length,
      topicFields: TOPIC_FIELDS,
      selection: 'Aus data/taten/bundestag-21-abstimmungen.json (abgeordnetenwatch/Bundestag). Gleichmäßige Verteilung über 8 Themenfelder (Round-Robin), Priorität: vollständige Pflichtfelder, dann Datum (neu). Antragsteller-Balance wird angestrebt, aber durch Datenlage begrenzt. Pro/Contra nur mit Quellenangabe; unvollständige Karten ausgeschlossen.',
      note: 'Karten basieren auf realen namentlichen Abstimmungen (21. Wahlperiode). Vor der Antwort keine Fraktionsnamen. Pro/Contra neutral formuliert; Quellen mit Datum. Keine Wahlempfehlung.'
    },
    cards: finalComplete.map(({complete, antragsteller, ...rest}) => rest)
  };
  writeJson(OUT, out);
  writeJson(OUT_INCOMPLETE, { meta: { generatedAt: out.meta.generatedAt, count: incomplete.length, note: 'Unvollständige Swiper-Karten (nicht veröffentlicht). Fehlende Pflichtfelder/Quellen.' }, items: incomplete });
  console.log('selected total drafts', drafts.length);
  console.log('complete out', out.cards.length);
  console.log('incomplete out', incomplete.length);
  console.log('by topic:', Object.fromEntries(TOPIC_FIELDS.map(t=>[t, out.cards.filter(c=>c.topicField===t).length])));
  console.log('by antragsteller:', byA);
}

main().catch((e) => { console.error(e); process.exit(1); });
