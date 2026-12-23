import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { AI_MODEL, AI_REQUEST_OPTIONS, extractAiText } from '../src/lib/brief-core.mjs';

const ROOT = process.cwd();
const PROGRAM_DIR = path.join(ROOT, 'data', 'programme');
const OUT_FILE = path.join(ROOT, 'data', 'programme-zusammenfassung.json');
const PARTIES = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/parties.json'), 'utf8'));

const MODEL_NAME = process.env.PROGRAM_SUMMARY_MODEL || AI_MODEL;
const GENERATED_AT = new Date().toISOString();
const MAX_STATEMENTS_PER_TOPIC = 3;
const MAX_CHARS_PER_STATEMENT = 220;

// 8 Wahlkompass-Themen (fest, gleiche Reihenfolge für alle Parteien)
const TOPICS = [
  { id: 'wirtschaft', label: 'Wirtschaft & Arbeit' },
  { id: 'migration', label: 'Migration & Integration' },
  { id: 'klima', label: 'Klima & Energie' },
  { id: 'soziales', label: 'Soziales & Rente' },
  { id: 'sicherheit', label: 'Innere Sicherheit' },
  { id: 'wohnen', label: 'Wohnen & Bauen' },
  { id: 'europa', label: 'Europa & Außenpolitik' },
  { id: 'bildung_digitalisierung', label: 'Bildung & Digitalisierung' },
];

const TOPIC_KEYWORDS = {
  wirtschaft: ['wirtschaft', 'arbeit', 'arbeitsmarkt', 'steuer', 'unternehmen', 'mittelstand', 'industrie', 'handel', 'haushalt', 'wachstum', 'tarif', 'lohn', 'jobs'],
  migration: ['migration', 'asyl', 'flucht', 'einwanderung', 'integration', 'abschieb', 'grenze', 'aufenthalt', 'schutzsuchende', 'einbürgerung'],
  klima: ['klima', 'energie', 'erneuerbar', 'co2', 'kohlenstoff', 'emission', 'wärme', 'strom', 'ausbau', 'energiewende', 'verkehrswende', 'umwelt', 'tempolimit'],
  soziales: ['rente', 'sozial', 'bürgergeld', 'grundsicherung', 'armut', 'pflege', 'gesundheit', 'familie', 'kindergrundsicherung', 'wohngeld', 'mindestlohn'],
  sicherheit: ['sicherheit', 'polizei', 'kriminal', 'straftat', 'innere sicherheit', 'bundeswehr', 'verteidigung', 'extremismus', 'gewalt', 'justiz'],
  wohnen: ['wohnen', 'miete', 'miet', 'bau', 'wohnungsbau', 'wohnraum', 'sozialwohnung', 'immobilien', 'heizung', 'grundsteuer'],
  europa: ['europa', 'eu', 'europäische union', 'außenpolitik', 'nato', 'ukraine', 'russland', 'völkerrecht', 'international', 'handelspolitik'],
  bildung_digitalisierung: ['bildung', 'schule', 'kita', 'universität', 'hochschule', 'ausbildung', 'digital', 'digitalisierung', 'forschung', 'internet', 'ki', 'künstliche intelligenz'],
};

const SYSTEM_RULES = [
  'Fasse Programmtext neutral zusammen.',
  'Keine Wertung, keine Empfehlung, keine Bias-Adjektive.',
  'Nur Inhalte aus dem gegebenen Quelltext.',
  'Keine Zahlen, Namen oder Fakten erfinden.',
  'Maximallänge pro Aussage: 220 Zeichen.',
  'Jede Aussage braucht eine Seitenangabe im Format "S. <n>" mit Seitenzahl aus dem Quelltext.',
  'Wenn das Thema im Quelltext nicht vorkommt: exakt "Nicht behandelt".',
];

function normalize(s = '') {
  return String(s).replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

function extractPdfText(pdfPath) {
  // Try pdftotext (Poppler). Keeps page breaks as form-feed.
  const res = spawnSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdfPath, '-'], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  if (!res.error && res.status === 0 && typeof res.stdout === 'string' && res.stdout.trim()) {
    return { text: res.stdout, source: 'pdftotext' };
  }
  return null;
}

function parsePageMarkedText(text) {
  // Supports markers like [Seite 12], --- Seite 12 ---, Seite 12
  const lines = String(text).split(/\n/);
  const pages = [];
  let currentPage = null;
  let buf = [];
  const push = () => {
    if (currentPage != null) {
      const t = normalize(buf.join('\n'));
      if (t) pages.push({ page: currentPage, text: t });
    }
    buf = [];
  };
  for (const line of lines) {
    const m = line.match(/(?:\[seite\s*(\d{1,4})\]|^[-\s]*seite\s*(\d{1,4})[-\s]*$|^##\s*seite\s*(\d{1,4})\b)/i);
    if (m) {
      push();
      currentPage = Number(m[1] || m[2] || m[3]);
      continue;
    }
    if (currentPage == null) {
      // No explicit marker yet: collect and assign later to section numbers
      buf.push(line);
    } else {
      buf.push(line);
    }
  }
  push();
  if (pages.length > 0) return pages;

  // Fallback: no explicit page markers. Split into chunks and label as Abschnitt n (NOT a page number).
  const raw = normalize(text);
  if (!raw) return [];
  const chunks = raw.split(/\n{2,}/).map((x) => normalize(x)).filter((x) => x.length > 40);
  return chunks.map((t, i) => ({ page: null, section: i + 1, text: t }));
}

function splitPdfPages(text) {
  // pdftotext uses form feed between pages
  const raw = String(text).split(/\f/);
  const pages = [];
  raw.forEach((t, idx) => {
    const cleaned = normalize(t);
    if (cleaned) pages.push({ page: idx + 1, text: cleaned });
  });
  return pages;
}

function chunkText(pages, maxChars = 1800) {
  const chunks = [];
  for (const p of pages) {
    const parts = p.text.split(/\n{2,}/).map((x) => normalize(x)).filter(Boolean);
    let buf = '';
    for (const part of parts) {
      const next = buf ? `${buf}\n${part}` : part;
      if (next.length > maxChars && buf) {
        chunks.push({ page: p.page ?? null, section: p.section ?? null, text: buf });
        buf = part;
      } else {
        buf = next;
      }
    }
    if (buf) chunks.push({ page: p.page ?? null, section: p.section ?? null, text: buf });
  }
  return chunks;
}

function pickRelevantChunks(chunks, topicId, limit = 6) {
  const kws = TOPIC_KEYWORDS[topicId] || [];
  const scored = chunks.map((c) => {
    const low = c.text.toLowerCase();
    let score = 0;
    for (const kw of kws) {
      if (low.includes(kw.toLowerCase())) score += 1;
    }
    return { ...c, score };
  }).filter((c) => c.score > 0);
  scored.sort((a, b) => b.score - a.score || String(a.page ?? a.section ?? 0).localeCompare(String(b.page ?? b.section ?? 0)));
  return scored.slice(0, limit);
}

function hasPageRef(s) {
  return /\bS\.\s*\d{1,4}\b/i.test(String(s || '')) || /\bSeite\s*\d{1,4}\b/i.test(String(s || ''));
}

function extractPageNumber(s) {
  const m = String(s || '').match(/\b(?:S\.|Seite)\s*(\d{1,4})\b/i);
  return m ? Number(m[1]) : null;
}

function cleanStatement(s) {
  return normalize(String(s || '').replace(/^[-*•\d.)\s]+/, '')).replace(/\s+/g, ' ').trim();
}

function statementInSource(statement, sourceText) {
  const st = normalize(statement).toLowerCase().replace(/\b(?:s\.|seite)\s*\d{1,4}\b/gi, '').replace(/[^a-zäöüß0-9\s]/gi, ' ').replace(/\s+/g, ' ').trim();
  if (st.length < 20) return false;
  const src = normalize(sourceText).toLowerCase();
  // Require a meaningful overlap: take some words and ensure they appear.
  const words = st.split(' ').filter((w) => w.length >= 4).slice(0, 8);
  if (words.length < 3) return false;
  let hits = 0;
  for (const w of words) if (src.includes(w)) hits++;
  return hits >= Math.min(4, words.length);
}

function dedupeStatements(items) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const k = cleanStatement(it.text).toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
}

async function loadProgramText(partyId) {
  const candidates = ['.txt', '.md', '.pdf'].map((ext) => path.join(PROGRAM_DIR, `${partyId}${ext}`));
  for (const file of candidates) {
    try {
      await fs.access(file);
    } catch {
      continue;
    }
    const ext = path.extname(file).toLowerCase();
    if (ext === '.pdf') {
      const extracted = extractPdfText(file);
      if (!extracted) {
        return { ok: false, file, reason: 'PDF gefunden, aber kein Text extrahiert (pdftotext nicht verfügbar?).' };
      }
      const pages = splitPdfPages(extracted.text);
      return { ok: true, file, pages, mode: extracted.source };
    }
    const text = await fs.readFile(file, 'utf8');
    const pages = parsePageMarkedText(text);
    return { ok: true, file, pages, mode: 'text' };
  }
  return { ok: false, file: null, reason: 'Keine Programmdatei in data/programme gefunden.' };
}

function buildExtractiveStatements(chunks, topicId) {
  // Conservative, source-only extractive fallback: take short sentences containing topic keywords.
  const kws = (TOPIC_KEYWORDS[topicId] || []).map((k) => k.toLowerCase());
  const out = [];
  for (const chunk of chunks) {
    if (chunk.page == null) continue; // no real page reference => cannot produce valid statement
    const sentences = normalize(chunk.text)
      .split(/(?<=[.!?])\s+/)
      .map((s) => cleanStatement(s))
      .filter((s) => s.length >= 30 && s.length <= MAX_CHARS_PER_STATEMENT);
    for (const sentence of sentences) {
      const low = sentence.toLowerCase();
      if (!kws.some((kw) => low.includes(kw))) continue;
      const text = `${sentence} (S. ${chunk.page})`;
      out.push({ text, page: chunk.page, sourceChunk: chunk.text });
      if (out.length >= MAX_STATEMENTS_PER_TOPIC) return out;
    }
  }
  return out;
}

async function summarizeTopicWithAI(envAi, party, topic, chunks) {
  // Optional Workers AI path. Returns array of {text,page} or null.
  if (!envAi || typeof envAi.run !== 'function') return null;
  const source = chunks.map((c) => `[S. ${c.page}] ${c.text}`).join('\n\n').slice(0, 6000);
  const prompt = [
    `Partei: ${party.name}`,
    `Thema: ${topic.label}`,
    'Aufgabe: Extrahiere bis zu 3 neutrale Aussagen nur aus dem Quelltext.',
    'Format: JSON-Array von Objekten: {"statement":"...","page":12}',
    'Regeln:',
    ...SYSTEM_RULES.map((r) => `- ${r}`),
    '',
    'Quelltext:',
    source,
  ].join('\n');

  const result = await envAi.run(MODEL_NAME, {
    messages: [
      { role: 'system', content: SYSTEM_RULES.join(' ') },
      { role: 'user', content: prompt }
    ],
    temperature: 0.1,
    max_tokens: 500,
    ...AI_REQUEST_OPTIONS,
  });
  const raw = extractAiText(result) || JSON.stringify(result?.result ?? result);
  const m = raw.match(/\[[\s\S]*\]/);
  if (!m) return null;
  try {
    const arr = JSON.parse(m[0]);
    if (!Array.isArray(arr)) return null;
    return arr.map((x) => ({
      text: cleanStatement(String(x?.statement || '')),
      page: Number(x?.page),
    })).filter((x) => x.text && Number.isFinite(x.page));
  } catch {
    return null;
  }
}

function validateStatements(statements, chunksByPage) {
  const out = [];
  for (const st of statements) {
    const text = cleanStatement(st.text);
    const page = Number(st.page);
    if (!text) continue;
    if (!Number.isFinite(page) || page <= 0) continue;
    if (text.length > MAX_CHARS_PER_STATEMENT + 20) continue;
    const withPage = hasPageRef(text) ? text : `${text} (S. ${page})`;
    if (!hasPageRef(withPage)) continue;
    const pageText = chunksByPage.get(page) || '';
    if (!pageText) continue;
    if (!statementInSource(withPage, pageText)) continue;
    out.push({ text: hasPageRef(text) ? text : `${text} (S. ${page})`, page });
    if (out.length >= MAX_STATEMENTS_PER_TOPIC) break;
  }
  return dedupeStatements(out);
}

async function summarizeParty(party, env = {}) {
  const loaded = await loadProgramText(party.id);
  const base = {
    id: party.id,
    name: party.name,
    short: party.short,
    programFile: loaded.file ? path.relative(ROOT, loaded.file).replace(/\\/g, '/') : null,
    status: loaded.ok ? 'verarbeitet' : 'kein_programmtext',
    note: loaded.ok ? null : loaded.reason,
    topics: {},
  };

  if (!loaded.ok) {
    for (const topic of TOPICS) {
      base.topics[topic.id] = { label: topic.label, status: 'Nicht behandelt', statements: [], note: 'Kein Programmtext mit Seitenbezug verfügbar.' };
    }
    return base;
  }

  const chunks = chunkText(loaded.pages);
  const chunksByPage = new Map();
  for (const c of chunks) {
    if (c.page == null) continue;
    chunksByPage.set(c.page, `${chunksByPage.get(c.page) || ''}\n${c.text}`);
  }

  for (const topic of TOPICS) {
    const relevant = pickRelevantChunks(chunks, topic.id, 6);
    if (relevant.length === 0) {
      base.topics[topic.id] = { label: topic.label, status: 'Nicht behandelt', statements: [], note: 'Thema im Programmtext nicht gefunden.' };
      continue;
    }

    let statements = null;
    // Optional AI path (if binding/env provided); default is deterministic extractive.
    try {
      const aiStatements = await summarizeTopicWithAI(env.AI, party, topic, relevant);
      if (aiStatements && aiStatements.length) {
        statements = validateStatements(aiStatements, chunksByPage);
      }
    } catch (e) {
      // ignore; fallback below
    }

    if (!statements || statements.length === 0) {
      const extracted = buildExtractiveStatements(relevant, topic.id);
      statements = validateStatements(extracted, chunksByPage);
    }

    if (!statements || statements.length === 0) {
      base.topics[topic.id] = { label: topic.label, status: 'Nicht behandelt', statements: [], note: 'Keine belastbare Aussage mit Seitenangabe gefunden/verifiziert.' };
    } else {
      base.topics[topic.id] = { label: topic.label, status: 'KI-Entwurf', statements };
    }
  }

  return base;
}

async function main() {
  await fs.mkdir(PROGRAM_DIR, { recursive: true });

  const parties = [];
  for (const party of PARTIES) {
    parties.push(await summarizeParty(party, { AI: globalThis.__AI_BINDING__ || null }));
  }

  const out = {
    meta: {
      kind: 'programme-zusammenfassung',
      status: 'KI-Entwurf',
      model: MODEL_NAME,
      generatedAt: GENERATED_AT,
      sourceDir: 'data/programme',
      rules: SYSTEM_RULES,
      topicCount: TOPICS.length,
      partyCount: parties.length,
      note: 'Automatisch erzeugt. Aussagen ohne verifizierte Seitenangabe werden verworfen. Fehlende Themen: "Nicht behandelt".'
    },
    topics: TOPICS,
    parties,
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(`[summarize-programme] Wrote ${OUT_FILE} (${parties.length} Parteien, ${TOPICS.length} Themen)`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => {
    console.error('[summarize-programme] Fehler:', e?.message || e);
    process.exit(1);
  });
}
