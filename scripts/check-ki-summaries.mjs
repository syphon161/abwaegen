import fs from 'node:fs/promises';
import path from 'node:path';
import {
  BRIEF_SUMMARY_MAX_CHARS,
  BRIEF_SUMMARY_MAX_SENTENCES,
} from '../src/lib/brief-core.mjs';

const ROOT = process.cwd();
const MIN_BRIEF_SUMMARY_CHARS = 40;
const MAX_BRIEF_LENGTH_RATIO = 3.5;
const BIAS_FILE = path.join(ROOT, 'data/bias-woerter.json');
const PROGRAM_FILE = path.join(ROOT, 'data/programme-zusammenfassung.json');
const BRIEF_FILES = [
  path.join(ROOT, 'src/data/brief.json'),
  path.join(ROOT, 'data/brief.json'),
];

function readJson(file) {
  return fs.readFile(file, 'utf8').then((s) => JSON.parse(s));
}

function normalize(s = '') {
  return String(s).replace(/\s+/g, ' ').trim();
}

function wordBoundaryRegex(word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(`(^|[^\\p{L}\\p{N}_])(${escaped})(?=[^\\p{L}\\p{N}_]|$)`, 'iu');
}

function findBiasHits(text, biasWords) {
  const hits = [];
  const t = String(text || '');
  for (const w of biasWords) {
    if (!w) continue;
    const re = wordBoundaryRegex(w);
    const m = t.match(re);
    if (!m) continue;
    // Ignore ALL-CAPS acronym matches (e.g. STARK program name) when the source word is an acronym
    const matched = m[2] || m[0];
    if (matched && matched.length >= 2 && matched === matched.toUpperCase() && matched !== matched.toLowerCase()) continue;
    hits.push(w);
  }
  return hits;
}

function rel(file) {
  return path.relative(ROOT, file).replace(/\\/g, '/');
}

function pushErr(errors, msg) { errors.push(msg); }

async function checkProgramme(errors, warnings, biasWords) {
  let data;
  try {
    data = await readJson(PROGRAM_FILE);
  } catch (e) {
    pushErr(errors, `programme-zusammenfassung.json: nicht lesbar (${e?.message || e})`);
    return;
  }

  const allowedStatus = ['KI-Entwurf', 'Statischer Auszug (ohne KI)', 'Statischer Auszug'];
  if (!allowedStatus.includes(String(data?.meta?.status || ''))) pushErr(errors, 'programme-zusammenfassung.json: meta.status muss "KI-Entwurf" oder "Statischer Auszug (ohne KI)" sein.');
  if (String(data?.meta?.status || '') === 'KI-Entwurf' && !normalize(data?.meta?.model)) pushErr(errors, 'programme-zusammenfassung.json: meta.model fehlt.');
  if (!normalize(data?.meta?.generatedAt)) pushErr(errors, 'programme-zusammenfassung.json: meta.generatedAt fehlt.');

  const parties = Array.isArray(data?.parties) ? data.parties : [];
  if (parties.length === 0) { pushErr(errors, 'programme-zusammenfassung.json: keine Parteien.'); return; }

  const stats = [];
  // Statische Auszüge (ohne KI) enthalten wörtliche Originalsätze aus den
  // Parteiprogrammen ("Originalsatz/Satzausschnitt"). Die nachfolgenden Stil-
  // Regeln (Bias-Wörter, Satzgrenze, führender Seitenmarker, Max-Länge,
  // Auslassungszeichen, Silbentrennung) sind für KI-generierte neutrale
  // Zusammenfassungen gedacht und liefern bei Wortlaut-Zitaten False-Positives.
  // Deshalb werden sie für statische Auszüge nicht angewendet. Struktur-
  // Prüfungen (Seitenquelle, leere Aussage, Thema, "Nicht behandelt") bleiben
  // für alle Auszüge erhalten.
  const isStaticExcerpt = /^Statischer Auszug/.test(String(data?.meta?.status || ''));
  for (const party of parties) {
    const topics = party?.topics && typeof party.topics === 'object' ? party.topics : {};
    let totalChars = 0;
    let totalStatements = 0;
    const topicEntries = Object.entries(topics);

    for (const [topicId, topic] of topicEntries) {
      const statements = Array.isArray(topic?.statements) ? topic.statements : [];
      const status = String(topic?.status || '');
      for (let i = 0; i < statements.length; i++) {
        const st = statements[i];
        const text = normalize(st?.text);
        const loc = `programme ${party.id}/${topicId}#${i + 1}`;

        if (!text) { pushErr(errors, `${loc}: leere Aussage.`); continue; }
        totalChars += text.length;
        totalStatements += 1;

        // page number belongs to the "page" field only
        const pageNum = Number(st?.page);
        const hasPage = Number.isInteger(pageNum) && pageNum > 0;
        const hasWebSource = /^https?:\/\//i.test(normalize(st?.source || ''));
        if (!hasPage && !hasWebSource) {
          pushErr(errors, `${loc}: Seitenangabe im Feld "page" fehlt oder ist ungültig.`);
        }
        if (/\b(?:S\.|Seite)\s*\d{1,4}\b/i.test(text)) {
          pushErr(errors, `${loc}: Seitenzahl darf nicht im Text stehen (nur im Feld "page").`);
        }

        // source reference required (program file / party program)
        if (!normalize(party.programFile) && !normalize(st?.source)) {
          pushErr(errors, `${loc}: Quelle/Programmdaten fehlen.`);
        }

        // Stil-Regeln für KI-Zusammenfassungen (Bias-Wörter, Satzgrenze,
        // führender Seitenmarker, Max-Länge, Auslassungszeichen,
        // Silbentrennung) gelten nicht für statische Auszüge mit wörtlichen
        // Parteiprogramm-Zitaten.
        if (!isStaticExcerpt) {
          // bias words
          const biasHits = findBiasHits(text, biasWords);
          if (biasHits.length > 0) pushErr(errors, `${loc}: wertende Wörter gefunden (${biasHits.join(', ')}): "${text}"`);

          // cleaned statement + max length guard
          if (text.length > 220) pushErr(errors, `${loc}: Aussage zu lang (${text.length} Zeichen, max 220).`);
          if (/…|\.{3,}/.test(text)) pushErr(errors, `${loc}: abgeschnittene Aussage (Auslassungszeichen) gefunden.`);
          if (/^(?:[-\\u2013\\u2014•·]\s*)?\d{1,4}\s*[-\\u2013\\u2014]/.test(text)) pushErr(errors, `${loc}: führender Seitenmarker im Text gefunden.`);
          if (!/^[„“»"'(]?[\p{Lu}]/u.test(text) || !/[.!?]["“”')\]]?$/u.test(text)) {
            pushErr(errors, `${loc}: Satz beginnt/endet nicht an einer Satzgrenze.`);
          }
          if (/\p{L}-\s+(?!(?:und|oder|sowie|bzw|beziehungsweise|bis|als|wie|aber|doch|denn|sondern)\b)\p{Ll}/u.test(text) || /www\.|main\s*menu|skip\s+to\s+content|zum\s+seitenanfang/i.test(text)) {
            pushErr(errors, `${loc}: Silbentrennung/Web-Artefakt im Text gefunden.`);
          }
        }
      }

      // "Nicht behandelt" must be explicit when no statements
      if (statements.length === 0 && status !== 'Nicht behandelt') {
        pushErr(errors, `programme ${party.id}/${topicId}: ohne Aussagen muss Status "Nicht behandelt" sein (ist: "${status || '-'}").`);
      }
      if (statements.length > 0 && status === 'Nicht behandelt') {
        pushErr(errors, `programme ${party.id}/${topicId}: hat Aussagen, darf nicht "Nicht behandelt" sein.`);
      }

      // same topic schema across parties
      if (!normalize(topic?.label)) pushErr(errors, `programme ${party.id}/${topicId}: Topic-Label fehlt.`);
    }

    // ensure all 8 topics present
    const expectedTopicIds = (data.topics || []).map((t) => t.id);
    for (const tid of expectedTopicIds) {
      if (!topics[tid]) pushErr(errors, `programme ${party.id}: Thema fehlt (${tid}).`);
    }

    stats.push({ id: party.id, name: party.name, totalChars, totalStatements, topicCount: topicEntries.length });
  }

  // Längen- und Aussagen-Balance nur für KI-generierte Auszüge prüfen;
  // statische Auszüge mit wörtlichen Zitaten haben parteispezifisch
  // unterschiedlich viele extrahierbare Sätze (z. B. kleinere Parteien),
  // was kein Datenfehler ist.
  if (!isStaticExcerpt) {
    // Length balance across parties (only among parties with actual content)
    const withContent = stats.filter((s) => s.totalStatements > 0);
    if (withContent.length >= 2) {
      const avgChars = withContent.reduce((n, s) => n + s.totalChars, 0) / withContent.length;
      const avgStmts = withContent.reduce((n, s) => n + s.totalStatements, 0) / withContent.length;
      for (const s of withContent) {
        const charRatio = avgChars > 0 ? s.totalChars / avgChars : 1;
        const stmtRatio = avgStmts > 0 ? s.totalStatements / avgStmts : 1;
        if (charRatio < 0.35 || charRatio > 2.8) {
          // Lower bound allows legitimately short-sentence programmes (e.g. Leichte Sprache)
          // while statement count is balanced separately below.
          pushErr(errors, `programme ${s.id}: Textlänge auffällig (${s.totalChars} Zeichen, Ø ${Math.round(avgChars)}; Verhältnis ${charRatio.toFixed(2)}).`);
        }
        if (stmtRatio < 0.4 || stmtRatio > 2.2) {
          pushErr(errors, `programme ${s.id}: Aussagenanzahl auffällig (${s.totalStatements}, Ø ${avgStmts.toFixed(1)}; Verhältnis ${stmtRatio.toFixed(2)}).`);
        }
      }
    } else {
      warnings.push('programme-zusammenfassung.json: keine Parteien mit extrahierten Aussagen (nur "Nicht behandelt") - Längenvergleich nicht anwendbar.');
    }
  }

  return stats;
}

async function checkBriefFile(file, errors, warnings, biasWords) {
  let data;
  try {
    data = await readJson(file);
  } catch (e) {
    pushErr(errors, `${rel(file)}: nicht lesbar (${e?.message || e})`);
    return;
  }
  if (!Array.isArray(data)) { pushErr(errors, `${rel(file)}: muss Array sein.`); return; }

  const aiEntries = data.filter((e) => e?.aiDraft === true || String(e?.status || '').includes('KI-Entwurf') || (Array.isArray(e?.tags) && e.tags.includes('KI-Entwurf')));
  const lengths = [];
  for (const entry of aiEntries) {
    const loc = `brief ${rel(file)} (${entry?.id || '?'})`;
    const summary = normalize(entry?.summary);
    if (!summary) { pushErr(errors, `${loc}: Zusammenfassung fehlt.`); continue; }
    lengths.push({ loc, len: summary.length });

    // source + date required
    const src = Array.isArray(entry?.sources) ? entry.sources[0] : null;
    if (!src || !normalize(src.url) || !normalize(src.label)) pushErr(errors, `${loc}: Quelle fehlt (Label/URL).`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(src?.date || ''))) pushErr(errors, `${loc}: Quelldatum fehlt/ungültig.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(entry?.date || ''))) pushErr(errors, `${loc}: Eintragsdatum fehlt/ungültig.`);

    // KI marker
    if (!String(entry?.status || '').includes('KI-Entwurf') && !(Array.isArray(entry?.tags) && entry.tags.includes('KI-Entwurf'))) {
      pushErr(errors, `${loc}: KI-Entwurf Kennzeichen fehlt.`);
    }

    // Satz- und Längenrahmen (gemeinsam mit der KI-Erzeugung)
    const sentenceCount = (summary
      .replace(/\b(\d{1,3})\./g, '$1<dot>') // dates/ordinals (auch 120. Sitzung), Jahreszahlen bleiben Satzende
      .replace(/\b(z\.\s*B|u\.\s*a|Nr|Dr|Prof|Abs|Art)\./gi, '$1<dot>')
      .match(/[.!?](\s|$)/g) || []).length;
    if (sentenceCount > BRIEF_SUMMARY_MAX_SENTENCES) {
      pushErr(errors, `${loc}: mehr als ${BRIEF_SUMMARY_MAX_SENTENCES} Sätze (${sentenceCount}).`);
    }
    if (summary.length > BRIEF_SUMMARY_MAX_CHARS) {
      pushErr(errors, `${loc}: Zusammenfassung zu lang (${summary.length} Zeichen, max ${BRIEF_SUMMARY_MAX_CHARS}).`);
    }
    if (summary.length < MIN_BRIEF_SUMMARY_CHARS) {
      pushErr(errors, `${loc}: Zusammenfassung zu kurz (${summary.length} Zeichen, min ${MIN_BRIEF_SUMMARY_CHARS}).`);
    }

    // bias words: warn only for automated brief entries so a single feed wording does not break the whole build/deploy
    const biasHits = findBiasHits(`${entry?.title || ''} ${summary}`, biasWords);
    if (biasHits.length > 0) warnings.push(`${loc}: wertende Wörter gefunden (${biasHits.join(', ')}) - bitte neutralisieren.`);
  }

  if (lengths.length >= 2) {
    const avg = lengths.reduce((a, b) => a + b.len, 0) / lengths.length;
    for (const { loc, len } of lengths) {
      const ratio = avg > 0 ? len / avg : 1;
      // Kurzfassungen reichen jetzt bis 600 Zeichen. Ältere, kürzere Einträge
      // können übergangsweise noch dabei sein; die Untergrenze wird deshalb
      // absolut geprüft und nur extreme Ausreißer nach oben gemeldet.
      if (ratio > MAX_BRIEF_LENGTH_RATIO) {
        pushErr(errors, `${loc}: Länge auffällig (${len} Zeichen, Ø ${Math.round(avg)}).`);
      }
    }
  }
}

async function main() {
  const errors = [];
  const warnings = [];
  let biasWords = [];
  try {
    const bias = await readJson(BIAS_FILE);
    biasWords = Array.isArray(bias?.words) ? bias.words.map((w) => normalize(w)).filter(Boolean) : [];
  } catch (e) {
    pushErr(errors, `bias-woerter.json: nicht lesbar (${e?.message || e})`);
  }
  if (biasWords.length === 0) pushErr(errors, 'bias-woerter.json: keine Wörter geladen.');

  await checkProgramme(errors, warnings, biasWords);
  for (const file of BRIEF_FILES) {
    try {
      await fs.access(file);
    } catch {
      continue; // optionale Datei nicht vorhanden
    }
    await checkBriefFile(file, errors, warnings, biasWords);
  }

  console.log(`[check-ki-summaries] Fehler: ${errors.length}, Warnungen: ${warnings.length}`);
  for (const w of warnings) console.log(`  WARN: ${w}`);
  for (const e of errors) console.log(`  ERROR: ${e}`);

  if (errors.length > 0) {
    console.error(`[check-ki-summaries] Fehlgeschlagen. Bitte Daten/Regeln korrigieren.`);
    process.exit(1);
  }
  console.log('[check-ki-summaries] OK');
}

main().catch((e) => {
  console.error('[check-ki-summaries] Fehler:', e?.message || e);
  process.exit(1);
});
