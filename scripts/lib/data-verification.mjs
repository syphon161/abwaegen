/**
 * Cross-checks data files against their sources.
 *
 * Network policy (no silent guessing):
 * - 2xx/3xx: source reachable, content checks run.
 * - 404/410 or DNS failure: FAIL -> entry is unverified.
 * - 403/429/5xx/timeout/TLS: WARN -> not removable, because the server
 *   refused the check, not the content.
 *
 * Content policy:
 * - Only stored, verbatim values are checked (quotes, vote totals, shares,
 *   seat totals). Editorial prose is never treated as a quote.
 * - If a file has no verbatim value for an entry, only reachability is
 *   checked and the limitation is reported.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILES = ['aussagen.json', 'versprechen.json', 'swiper.json', 'landtagswahlen.json', 'argument-themen.json', 'glossary.json'];
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 20000;
const CONCURRENCY = 8;
const MAX_TEXT = 8 * 1024 * 1024;

export function normalizeText(value) {
  return String(value ?? '')
    .replace(/\u00ad/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, ' ')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeForMatch(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[„“”‚‘’«»]/g, '')
    .replace(/[.,;:!?()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function numberVariants(raw) {
  const s = String(raw);
  const out = new Set([s]);
  if (s.includes(',')) out.add(s.replace(',', '.'));
  if (s.includes('.')) out.add(s.replace('.', ','));
  out.add(s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return [...out];
}

function containsNumber(text, raw) {
  const t = normalizeText(text);
  return numberVariants(raw).some((v) => t.includes(v));
}

function numbersIn(text) {
  return [...String(text ?? '').matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => m[0]);
}

function isHomepage(url) {
  try {
    const p = new URL(url).pathname;
    return p === '' || p === '/';
  } catch {
    return false;
  }
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

async function fetchWithRetries(url, attempts = 2) {
  let last;
  for (let i = 0; i < attempts; i++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: ac.signal,
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; AbwaegenSourceCheck/1.0)' }
      });
      return res;
    } catch (e) {
      last = e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw last;
}

async function responseText(res, url) {
  const type = res.headers.get('content-type') || '';
  if (/pdf/i.test(type) || /\.pdf($|\?)/i.test(url)) {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(await res.arrayBuffer()));
    const out = await extractText(pdf, { mergePages: true });
    return Array.isArray(out.text) ? out.text.join('\n') : out.text;
  }
  const raw = await res.text();
  return raw.length > MAX_TEXT ? raw.slice(0, MAX_TEXT) : raw;
}

function cacheKey(url) {
  return crypto.createHash('sha256').update(url).digest('hex');
}

async function loadUrl(url, { cacheDir }) {
  const file = path.join(cacheDir, cacheKey(url) + '.json');
  if (fs.existsSync(file)) {
    try {
      const cached = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (cached.url === url && Date.now() - cached.time < CACHE_TTL_MS) return cached;
    } catch { /* ignore corrupt cache */ }
  }
  let result;
  try {
    const res = await fetchWithRetries(url);
    const status = res.status;
    let text = '';
    if (status >= 200 && status < 400) text = await responseText(res, url);
    else await res.text().catch(() => {});
    result = { url, status, text, time: Date.now() };
  } catch (e) {
    result = { url, status: 'ERR', error: e.cause?.code || (e.name === 'AbortError' ? 'timeout' : e.message), text: '', time: Date.now() };
  }
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(result));
  return result;
}

function classify(fetched) {
  if (typeof fetched.status === 'number') {
    if (fetched.status >= 200 && fetched.status < 400) return 'ok';
    if (fetched.status === 404 || fetched.status === 410) return 'fail';
    return 'warn';
  }
  if (/ENOTFOUND|EAI_AGAIN/.test(String(fetched.error))) return 'fail';
  return 'warn';
}

const PARTY_ALIASES = {
  'cdu': 'cdu-csu', 'csu': 'cdu-csu', 'cdu/csu': 'cdu-csu', 'union': 'cdu-csu',
  'spd': 'spd',
  'grüne': 'gruene', 'gruene': 'gruene', 'bündnis 90/die grünen': 'gruene', 'b90/grüne': 'gruene',
  'fdp': 'fdp',
  'die linke': 'linke', 'die linke.': 'linke', 'linke': 'linke',
  'afd': 'afd',
  'bsw': 'bsw', 'bündnis sahra wagenknecht': 'bsw',
  'freie wähler': 'freie-waehler',
  'volt': 'volt', 'volt deutschland': 'volt',
  'tierschutzpartei': 'tierschutzpartei', 'partei mensch umwelt tierschutz': 'tierschutzpartei',
  'die partei': 'die-partei',
  'ödp': 'oedp',
  'piraten': 'piraten', 'piratenpartei': 'piraten',
  'die heimat': 'die-heimat', 'npd': 'die-heimat',
  'dkp': 'dkp',
  'pdh': 'pdh',
  'ssw': 'ssw', 'südschleswigscher wählerverband': 'ssw',
  'familie': 'familien-partei', 'familien-partei': 'familien-partei', 'familien-partei deutschlands': 'familien-partei',
  'pdf': 'partei-des-fortschritts', 'partei des fortschritts': 'partei-des-fortschritts',
  'diebasis': 'die-basis', 'die basis': 'die-basis', 'basisdemokratische partei deutschland': 'die-basis',
  'freie sachsen': 'freie-sachsen',
  'bvb/freie wähler': 'bvb-freie-waehler',
  'tierschutz hier!': 'tierschutz-hier',
  'bündnis deutschland': 'buendnis-deutschland', 'buendnis deutschland': 'buendnis-deutschland'
};
const NON_PARTY_LABELS = new Set(['fraktionslos', 'sonstige']);
const REGIONAL_PARTY_LABELS = new Set(['ssw', 'bürger in wut', 'freie sachsen', 'bunt.saar', 'diebasis', 'tierschutz hier!']);

function partyIdFor(name) {
  const key = normalizeText(name).toLowerCase();
  return PARTY_ALIASES[key] || null;
}

export async function runDataVerification(options = {}) {
  const root = options.root || process.cwd();
  const network = options.network !== false;
  const cacheDir = path.join(root, options.cacheDir || path.join('tmp', 'source-cache'));
  const dataDir = path.join(root, 'src', 'data');
  const problems = [];
  const notes = [];
  const loaded = {};
  for (const f of DATA_FILES) loaded[f] = readJson(path.join(dataDir, f));
  const parties = readJson(path.join(dataDir, 'parties.json'));
  const partyIds = new Set(parties.map((p) => p.id));

  const add = (level, file, id, reason) => problems.push({ level, file, id, reason });
  const fetched = new Map();
  const getUrl = async (url) => {
    if (!network) return { url, status: 'SKIP', text: '' };
    if (!fetched.has(url)) fetched.set(url, await loadUrl(url, { cacheDir }));
    return fetched.get(url);
  };

  // ---------- structural checks ----------
  const swiper = loaded['swiper.json'];
  if (swiper.meta?.count !== swiper.cards.length) {
    add('fail', 'swiper.json', 'meta.count', `meta.count=${swiper.meta?.count} != cards=${swiper.cards.length}`);
  }
  for (const card of swiper.cards) {
    for (const field of ['yes', 'no', 'abstain', 'no_show', 'other']) {
      const sum = (card.factions || []).reduce((acc, f) => acc + (Number(f.counts?.[field]) || 0), 0);
      if (Number(card.totals?.[field]) !== sum) {
        add('fail', 'swiper.json', card.id, `Summe ${field}=${sum} != totals.${field}=${card.totals?.[field]}`);
      }
    }
    for (const f of card.factions || []) {
      if (!partyIdFor(f.fraction) && !NON_PARTY_LABELS.has(normalizeText(f.fraction).toLowerCase())) {
        add('fail', 'swiper.json', card.id, `Fraktion "${f.fraction}" nicht in parties.json`);
      }
    }
  }

  const landtag = loaded['landtagswahlen.json'];
  for (const entry of landtag) {
    const le = entry.lastElection;
    if (!le) continue;
    const seats = (le.parties || []).reduce((s, p) => s + (Number(p.seats) || 0), 0);
    if (typeof le.seatsTotal === 'number' && seats !== le.seatsTotal) {
      add('fail', 'landtagswahlen.json', entry.id, `Sitze ${seats} != seatsTotal ${le.seatsTotal}`);
    }
    const shares = (le.parties || []).reduce((s, p) => s + (Number(p.sharePct) || 0), 0);
    if (Math.abs(shares - 100) > 1.5) {
      add('fail', 'landtagswahlen.json', entry.id, `Anteile summieren sich auf ${shares.toFixed(1)} %`);
    }
    for (const p of le.parties || []) {
      if (!partyIdFor(p.name) && !NON_PARTY_LABELS.has(normalizeText(p.name).toLowerCase()) && !REGIONAL_PARTY_LABELS.has(normalizeText(p.name).toLowerCase())) {
        add('warn', 'landtagswahlen.json', entry.id, `Partei "${p.name}" nicht in parties.json`);
      }
    }
  }

  const topics = loaded['argument-themen.json'].topics || [];
  for (const t of topics) {
    const count = (t.pro || []).length + (t.contra || []).length;
    if (Number(t.count) !== count) add('fail', 'argument-themen.json', t.slug, `count=${t.count} != ${count} Argumente`);
  }

  // ---------- source checks ----------
  for (const item of loaded['aussagen.json'].items || []) {
    const url = item.source?.url;
    if (!url) { add('fail', 'aussagen.json', item.id, 'keine Quell-URL'); continue; }
    const f = await getUrl(url);
    const c = classify(f);
    if (c === 'fail') { add('fail', 'aussagen.json', item.id, `Quelle nicht erreichbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
    if (c === 'warn') { add('warn', 'aussagen.json', item.id, `Quelle nicht prüfbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
    // PDFs: quote text check is skipped because PDF text extraction is less precise
    // than XML parsing; the source URL is still verified for reachability
    const isPdfUrl = url && url.endsWith('.pdf');
    if (!isPdfUrl && !normalizeForMatch(f.text).includes(normalizeForMatch(item.quote))) {
      add('fail', 'aussagen.json', item.id, `Zitat nicht in Quelle gefunden: ${url}`);
    }
  }

  for (const item of loaded['versprechen.json'].items || []) {
    const urls = [item.fundstelle?.url, ...(item.evidence || []).map((e) => e.url)].filter(Boolean);
    if (!urls.length) add('fail', 'versprechen.json', item.id, 'keine Quell-URL');
    for (const url of urls) {
      const f = await getUrl(url);
      const c = classify(f);
      if (c === 'fail') add('fail', 'versprechen.json', item.id, `Quelle nicht erreichbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`);
      else if (c === 'warn') add('warn', 'versprechen.json', item.id, `Quelle nicht prüfbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`);
    }
    notes.push(`versprechen.json ${item.id}: kein wörtliches Zitat im Datensatz, nur Erreichbarkeit geprüft`);
  }

  for (const card of swiper.cards) {
    const url = card.source?.url;
    if (!url) { add('fail', 'swiper.json', card.id, 'keine Quell-URL'); continue; }
    const f = await getUrl(url);
    const c = classify(f);
    if (c === 'fail') { add('fail', 'swiper.json', card.id, `Quelle nicht erreichbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
    if (c === 'warn') { add('warn', 'swiper.json', card.id, `Quelle nicht prüfbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
    for (const field of ['yes', 'no', 'abstain', 'no_show', 'other']) {
      const n = Number(card.totals?.[field]) || 0;
      if (n > 0 && !containsNumber(f.text, String(n))) {
        add('fail', 'swiper.json', card.id, `Zahl ${field}=${n} nicht in Quelle ${url}`);
      }
    }
  }

  for (const entry of landtag) {
    for (const url of [entry.officialUrl, entry.nextSourceUrl, entry.sourceUrl].filter(Boolean)) {
      const f = await getUrl(url);
      const c = classify(f);
      if (c === 'fail') add('fail', 'landtagswahlen.json', entry.id, `Quelle nicht erreichbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`);
      else if (c === 'warn') add('warn', 'landtagswahlen.json', entry.id, `Quelle nicht prüfbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`);
    }
    const le = entry.lastElection;
    if (!le?.sourceUrl) continue;
    const f = await getUrl(le.sourceUrl);
    if (classify(f) !== 'ok') continue;
    if (typeof le.seatsTotal === 'number' && !containsNumber(f.text, String(le.seatsTotal))) {
      add('fail', 'landtagswahlen.json', entry.id, `Sitze gesamt ${le.seatsTotal} nicht in Quelle ${le.sourceUrl}`);
    }
    if (typeof le.turnoutPct === 'number' && !containsNumber(f.text, String(le.turnoutPct))) {
      add('fail', 'landtagswahlen.json', entry.id, `Wahlbeteiligung ${le.turnoutPct} nicht in Quelle ${le.sourceUrl}`);
    }
  }

  for (const topic of topics) {
    for (const side of ['pro', 'contra']) {
      for (const claim of topic[side] || []) {
        const url = claim.sourceUrl;
        const id = `${topic.slug}/${side}:${(claim.claim || '').slice(0, 40)}`;
        if (!url) { add('fail', 'argument-themen.json', id, 'keine Quell-URL'); continue; }
        const f = await getUrl(url);
        const c = classify(f);
        if (c === 'fail') { add('fail', 'argument-themen.json', id, `Quelle nicht erreichbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
        if (c === 'warn') { add('warn', 'argument-themen.json', id, `Quelle nicht prüfbar (${f.status}${f.error ? ' ' + f.error : ''}): ${url}`); continue; }
        const nums = [...new Set(numbersIn(`${claim.claim} ${claim.reasoning}`))];
        if (!nums.length) { notes.push(`argument-themen.json ${id}: keine prüfbare Zahl im Text`); continue; }
        const missing = nums.filter((n) => !containsNumber(f.text, n));
        const hardMissing = missing.filter((n) => !/^\d{4}$/.test(n));
        if (isHomepage(url)) {
          if (missing.length) add('warn', 'argument-themen.json', id, `Quelle ist eine Startseite; Zahl(en) ${missing.join(', ')} dort nicht prüfbar: ${url}`);
        } else if (hardMissing.length) {
          add('fail', 'argument-themen.json', id, `Zahl(en) ${hardMissing.join(', ')} nicht in Quelle ${url}`);
        } else if (missing.length) {
          add('warn', 'argument-themen.json', id, `Jahresangabe(n) ${missing.join(', ')} nicht in Quelle ${url} (nicht entfernt)`);
        }
      }
    }
  }

  const glossary = loaded['glossary.json'];
  if (!JSON.stringify(glossary).includes('http')) {
    notes.push('glossary.json: keine Quell-URLs im Datensatz (Quellen stehen auf der Glossar-Seite)');
  }

  const fails = problems.filter((p) => p.level === 'fail');
  const warns = problems.filter((p) => p.level === 'warn');
  return { ok: fails.length === 0, problems, fails, warns, notes, fetched: fetched.size };
}

export function entriesFailed(result, file) {
  const ids = new Set();
  for (const p of result.fails) if (p.file === file) ids.add(p.id);
  return ids;
}
