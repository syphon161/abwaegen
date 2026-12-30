import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const PROGRAMME_FILE = path.join(ROOT, 'data', 'programme-zusammenfassung.json');
const BIAS_FILE = path.join(ROOT, 'data', 'bias-woerter.json');
const MAX_CHARS_PER_STATEMENT = 220;
const MIN_SENTENCE_CHARS = 20;

// PDF font-mapping artefacts found in extracted programme texts.
const LIGATURE_FIXES = new Map([
  ['\u6600', 'f'],
  ['\u7400', 't'],
  ['\u6900', 'i'],
  ['\u6c00', 'l'],
]);

const CONNECTORS = new Set(['und', 'oder', 'sowie', 'bzw', 'beziehungsweise', 'bis', 'als', 'wie', 'aber', 'doch', 'denn', 'sondern']);

const ABBREVIATIONS = [
  'z. B.', 'z.B.', 'u. a.', 'u.a.', 'd. h.', 'd.h.', 'bzw.', 'usw.', 'etc.', 'vgl.', 'ca.', 'ggf.', 'evtl.', 'inkl.',
  'Abs.', 'Art.', 'Nr.', 'Dr.', 'Prof.', 'S.', 'Bd.', 'Hrsg.', 'Mr.', 'Mrs.', 'Ms.', 'St.', 'Co.',
  'Jan.', 'Feb.', 'Mrz.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.',
];

// Words that typically begin a complete German sentence (lower case for comparison).
const SENTENCE_STARTERS = new Set([
  'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man',
  'der', 'die', 'das', 'den', 'dem', 'des', 'dieser', 'diese', 'dieses', 'diesem', 'diesen',
  'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines',
  'unser', 'unsere', 'unseren', 'unserem', 'unserer', 'unseres', 'euer', 'eure',
  'viele', 'manche', 'alle', 'einige', 'wenige', 'mehrere', 'zahlreiche', 'jede', 'jeder', 'jedes',
  'niemand', 'etwas', 'nichts', 'alles', 'beide', 'beides',
  'wer', 'was', 'wie', 'wo', 'wann', 'warum', 'weshalb', 'welche', 'welcher', 'welches', 'welchem', 'welchen',
  'für', 'mit', 'im', 'in', 'am', 'an', 'auf', 'aus', 'bei', 'beim', 'nach', 'von', 'vom', 'zu', 'zum', 'zur',
  'durch', 'über', 'unter', 'vor', 'gegen', 'ohne', 'um', 'bis', 'seit', 'trotz', 'wegen', 'während',
  'als', 'wenn', 'falls', 'ob', 'dass', 'weil', 'damit', 'sofern', 'sobald',
  'deshalb', 'deswegen', 'darum', 'daher', 'dennoch', 'jedoch', 'aber', 'doch', 'denn', 'auch', 'nur',
  'schon', 'bereits', 'außerdem', 'zudem', 'ferner', 'gleichzeitig', 'insbesondere', 'zunehmend', 'ähnlich',
  'anschließend', 'danach', 'davor', 'dabei', 'dafür', 'dagegen', 'allerdings', 'vielmehr', 'stattdessen',
  'insgesamt', 'künftig', 'zukünftig', 'heute', 'früher', 'bisher', 'nun', 'jetzt', 'hier', 'dort', 'so',
  'dadurch', 'davon', 'dazu',
]);

// Function words after which a capitalised starter word is not a new sentence.
const NON_STARTER_PREVIOUS = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'zum', 'zur', 'zu', 'von', 'vom', 'mit', 'für', 'auf', 'in', 'im', 'an', 'am', 'bei', 'beim',
  'aus', 'nach', 'über', 'unter', 'vor', 'gegen', 'ohne', 'um', 'bis', 'seit', 'trotz', 'wegen',
  'während', 'und', 'oder', 'aber', 'denn', 'dass', 'ob', 'wenn', 'als', 'wie', 'so', 'auch', 'nur',
]);

// Page headers / section labels that are glued to the first body sentence.
const KNOWN_HEADING_PREFIXES = [
  'Familien geben Sicherheit ',
  'Finanzielle Benachteiligung von Familien beseitigen ',
  'Editorial ',
];

const WEB_JUNK = /(?:https?:\/\/|www\.|main\s*menu|skip\s+to\s+content|zum\s+seitenanfang|cookie)/i;

function normalizeWhitespace(s) {
  return String(s ?? '').replace(/\u00a0/g, ' ').replace(/[ \t\r\n\f\v]+/g, ' ').trim();
}

function trimAtEllipsis(text) {
  const idx = text.indexOf('…');
  if (idx === -1) {
    if (/\.{3,}/.test(text)) return null;
    return text;
  }
  const before = text.slice(0, idx);
  // Keep only the last complete sentence before the truncation marker.
  const boundary = /[.!?](?:["“”')\]]?)(?=\s|$)/g;
  let lastEnd = -1;
  let m;
  while ((m = boundary.exec(before))) {
    const prev = before.slice(Math.max(0, m.index - 12), m.index);
    if (/\b(?:z\.?\s*B|u\.?\s*a|d\.?\s*h|bzw|usw|etc|vgl|ca|ggf|evtl|inkl|Abs|Art|Nr|Dr|Prof|Bd|Hrsg)\.$/i.test(prev)) continue;
    if (/\b\d{1,3}$/.test(prev)) continue; // ordinal fragment such as "des 2."
    lastEnd = m.index + m[0].length;
  }
  if (lastEnd <= 0) return null;
  return before.slice(0, lastEnd).trim();
}

function joinLineHyphenation(text) {
  let out = text;
  let prev;
  do {
    prev = out;
    out = out.replace(/(\p{L}+)-\s+(\p{L}+)/gu, (m, left, right) => {
      const rightLower = right.toLowerCase();
      if (left.toLowerCase() === 'know' && rightLower === 'how') return 'Know-how';
      if (CONNECTORS.has(rightLower)) return `${left}- ${right}`;
      if (/^\p{Lu}/u.test(right)) return `${left}-${right}`;
      return `${left}${right}`;
    });
  } while (out !== prev);
  return out;
}

function stripLeadingPageMarkers(text) {
  let s = text;
  let prev;
  do {
    prev = s;
    s = s.replace(/^(?:[-\\u2013\\u2014•·]\s*)?(?:Seite\s*)?\d{1,4}\s*[-\\u2013\\u2014]\s*/i, '').trim();
  } while (s !== prev);
  s = s.replace(/^Seite\s+\d{1,4}\s+/i, '').trim();
  s = s.replace(/^\d{1,4}(?:\s+\d{1,4})?\s+(?=\S)/, '').trim();
  s = s.replace(/^\d+(?:\.\d+){1,3}\s+(?=\S)/, '').trim();
  return s;
}

function stripLeadingAllCapsHeader(text) {
  const tokens = [...text.matchAll(/\S+/g)];
  let i = 0;
  let upperLetterTokens = 0;
  while (i < tokens.length) {
    const tok = tokens[i][0];
    const letters = tok.match(/\p{L}/gu) || [];
    if (letters.length === 0) {
      if (upperLetterTokens > 0) {
        i++;
        continue;
      }
      break;
    }
    const hasLower = /\p{Ll}/u.test(tok);
    if (hasLower) break;
    upperLetterTokens++;
    i++;
  }
  if (upperLetterTokens >= 2 && i > 0) {
    if (i >= tokens.length) return '';
    return text.slice(tokens[i].index).trim();
  }
  return text;
}

function protectAbbreviations(text) {
  let out = text;
  const restore = [];
  for (const abbr of ABBREVIATIONS) {
    const escaped = abbr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escaped, 'g');
    out = out.replace(re, (match) => {
      const token = `\uE000${restore.length}\uE001`;
      restore.push(match.replace(/\./g, '\uE002'));
      return token;
    });
  }
  return { text: out, restore };
}

function restoreAbbreviations(text, restore) {
  let out = text;
  for (let i = 0; i < restore.length; i++) {
    out = out.replace(`\uE000${i}\uE001`, restore[i]);
  }
  return out.replace(/\uE002/g, '.');
}

function splitSentences(text) {
  const protectedText = protectAbbreviations(text);
  const s = protectedText.text;
  const parts = [];
  const re = /[.!?]+["“”')\]]*(?=[ \t\r\n]+[„“»"'(\[]?[\p{Lu}\p{N}]|$)/gu;
  let start = 0;
  let m;
  while ((m = re.exec(s))) {
    const end = m.index + m[0].length;
    parts.push(restoreAbbreviations(s.slice(start, end).trim(), protectedText.restore));
    start = end;
  }
  if (start < s.length) parts.push(restoreAbbreviations(s.slice(start).trim(), protectedText.restore));
  return parts.filter(Boolean);
}

function trimHeadingPrefix(text) {
  let s = text;
  for (const prefix of KNOWN_HEADING_PREFIXES) {
    if (s.startsWith(prefix)) s = s.slice(prefix.length).trim();
  }
  const tokens = [...s.matchAll(/[\p{L}][\p{L}\p{M}’'\-]*/gu)];
  if (tokens.length < 2) return s;
  const firstLower = tokens[0][0].toLowerCase();
  const startsWithStarter = SENTENCE_STARTERS.has(firstLower);
  let bestOffset = 0;
  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i][0];
    if (!/^\p{Lu}/u.test(tok)) continue;
    if (!SENTENCE_STARTERS.has(tok.toLowerCase())) continue;
    const prevWord = i > 0 ? tokens[i - 1][0].toLowerCase() : '';
    if (NON_STARTER_PREVIOUS.has(prevWord)) continue;
    const offset = tokens[i].index;
    const prefix = s.slice(0, offset).trim();
    if (!prefix || prefix.length > 100) continue;
    if (/[.!?]/.test(prefix)) continue;
    if (prefix.includes(':') && startsWithStarter) continue;
    bestOffset = offset;
  }
  return bestOffset > 0 ? s.slice(bestOffset).trim() : s;
}

function hasBalancedPairs(text) {
  const pairs = [['(', ')'], ['[', ']'], ['«', '»']];
  for (const [open, close] of pairs) {
    let depth = 0;
    for (const ch of text) {
      if (ch === open) depth++;
      else if (ch === close) {
        depth--;
        if (depth < 0) return false;
      }
    }
    if (depth !== 0) return false;
  }
  return true;
}

function findBiasHits(text, biasWords) {
  const hits = [];
  const t = String(text || '');
  for (const word of biasWords) {
    if (!word) continue;
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    const re = new RegExp(`(^|[^\\p{L}\\p{N}_])(${escaped})(?=[^\\p{L}\\p{N}_]|$)`, 'iu');
    const m = t.match(re);
    if (!m) continue;
    const matched = m[2] || m[0];
    if (matched && matched.length >= 2 && matched === matched.toUpperCase() && matched !== matched.toLowerCase()) continue;
    hits.push(word);
  }
  return hits;
}

function isValidSentence(text) {
  if (!text || text.length < MIN_SENTENCE_CHARS) return false;
  if (!/^[„“»"'(]?[\p{Lu}]/u.test(text)) return false;
  if (!/[.!?]["“”')\]]?$/u.test(text)) return false;
  if (text.includes('…') || /\.{3,}/.test(text)) return false;
  if (/\b\d{1,3}\.$/.test(text)) return false;
  if (/\b(?:z\.?\s*B|u\.?\s*a|d\.?\s*h|bzw|usw|etc|vgl|ca|ggf|evtl|inkl|Abs|Art|Nr|Dr|Prof|S|Bd|Hrsg)\.$/i.test(text)) return false;
  if (!hasBalancedPairs(text)) return false;
  if (/[\p{Ll}]-\s+\p{Ll}/u.test(text) && !/\b(?:und|oder|sowie|bzw|beziehungsweise|bis|als|wie|aber|doch|denn|sondern)\b/u.test(text)) return false;
  if (/\b(?:S\.|Seite)\s*\d{1,4}\b/i.test(text)) return false;
  if (/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u202a-\u202e\u2060\ufeff\u3400-\u9fff\uac00-\ud7af]/u.test(text)) return false;
  if (/[•·]/.test(text)) return false;
  if (/^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s+\d{4}\b/u.test(text)) return false;
  if (/^\d+\s+[\p{Ll}]/u.test(text)) return false;
  const letters = [...text].filter((c) => /\p{L}/u.test(c));
  if (letters.length === 0) return false;
  const upper = letters.filter((c) => c === c.toUpperCase() && c !== c.toLowerCase()).length;
  if (letters.length >= 20 && upper / letters.length > 0.78 && !/\b(?:SPD|CDU|CSU|FDP|AfD|BSW|DKP|ÖDP|EU|NATO|CO2|BKA|DKP)\b/.test(text)) return false;
  return true;
}

function cleanStatement(rawText) {
  const raw = String(rawText ?? '');
  if (WEB_JUNK.test(raw)) return { text: '', reason: 'web-artifact' };

  let text = raw.replace(/\s*\(\s*S\.\s*\d{1,4}\b[^)]*\)\s*$/i, '').trim();
  for (const [bad, good] of LIGATURE_FIXES) text = text.split(bad).join(good);
  text = text.replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '');
  text = normalizeWhitespace(text);

  const atEllipsis = trimAtEllipsis(text);
  if (atEllipsis === null) return { text: '', reason: 'truncated' };
  text = atEllipsis;

  text = joinLineHyphenation(text);
  text = text.replace(/[•·]+/g, ' ');
  text = normalizeWhitespace(text);
  text = stripLeadingPageMarkers(text);
  text = normalizeWhitespace(stripLeadingAllCapsHeader(text));
  if (!text) return { text: '', reason: 'empty-after-prefix-cleanup' };

  const chunks = splitSentences(text);
  const sentences = [];
  for (let i = 0; i < chunks.length; i++) {
    const chunk = normalizeWhitespace(chunks[i]);
    const candidate = i === 0 ? normalizeWhitespace(trimHeadingPrefix(chunk)) : chunk;
    if (isValidSentence(candidate)) sentences.push(candidate);
  }
  if (sentences.length === 0) return { text: '', reason: 'no-valid-sentence' };

  let out = '';
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > MAX_CHARS_PER_STATEMENT) {
      if (!out) return { text: '', reason: 'over-max-length' };
      break;
    }
    out = next;
  }
  if (!out) return { text: '', reason: 'empty' };
  return { text: out };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const verbose = process.argv.includes('--verbose');
  const data = JSON.parse(await fs.readFile(PROGRAMME_FILE, 'utf8'));
  let biasWords = [];
  try {
    const bias = JSON.parse(await fs.readFile(BIAS_FILE, 'utf8'));
    biasWords = Array.isArray(bias?.words) ? bias.words.map((w) => normalizeWhitespace(w)).filter(Boolean) : [];
  } catch {
    biasWords = [];
  }
  const dropped = [];
  let inputStatements = 0;
  let keptStatements = 0;
  const topicsSetToUntreated = [];

  for (const party of data.parties || []) {
    for (const [topicId, topic] of Object.entries(party.topics || {})) {
      const statements = Array.isArray(topic.statements) ? topic.statements : [];
      const hadStatements = statements.length > 0;
      const kept = [];

      for (let i = 0; i < statements.length; i++) {
        const st = statements[i];
        inputStatements++;
        const page = Number(st?.page ?? (String(st?.text || '').match(/\(\s*S\.\s*(\d{1,4})\b/i)?.[1]));
        if (!Number.isInteger(page) || page <= 0) {
          dropped.push({ party: party.id, topic: topicId, index: i + 1, page: st?.page, reason: 'invalid-page', raw: st?.text });
          continue;
        }
        const result = cleanStatement(st?.text);
        if (!result.text) {
          dropped.push({ party: party.id, topic: topicId, index: i + 1, page, reason: result.reason, raw: st?.text });
          continue;
        }
        if (result.text.length > MAX_CHARS_PER_STATEMENT) {
          dropped.push({ party: party.id, topic: topicId, index: i + 1, page, reason: 'over-max-length', raw: st?.text });
          continue;
        }
        const biasHits = findBiasHits(result.text, biasWords);
        if (biasHits.length > 0) {
          dropped.push({ party: party.id, topic: topicId, index: i + 1, page, reason: `bias-word:${biasHits.join(',')}`, raw: st?.text, cleaned: result.text });
          continue;
        }
        kept.push({ ...st, text: result.text, page });
        keptStatements++;
        if (verbose && result.text !== st?.text) {
          console.log(`CLEAN | ${party.id}/${topicId}#${i + 1} p${page}\n  - ${st.text}\n  + ${result.text}`);
        }
      }

      if (kept.length > 0) {
        topic.statements = kept;
        topic.status = 'Aus Programm extrahiert';
      } else if (hadStatements) {
        topic.statements = [];
        topic.status = 'Nicht behandelt';
        topic.note = 'Nach Bereinigung keine vollständig lesbare Aussage zum Thema verblieben.';
        topicsSetToUntreated.push(`${party.id}/${topicId}`);
        if (verbose) console.log(`TOPIC -> Nicht behandelt | ${party.id}/${topicId}`);
      }
    }
  }

  if (verbose) {
    for (const d of dropped) {
      console.log(`DROP | ${d.party}/${d.topic}#${d.index} p${d.page} | ${d.reason} | ${JSON.stringify(d.raw)}${d.cleaned ? ` -> ${JSON.stringify(d.cleaned)}` : ''}`);
    }
  }

  if (!dryRun) {
    await fs.writeFile(PROGRAMME_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
  }

  const reasonCounts = {};
  for (const d of dropped) reasonCounts[d.reason] = (reasonCounts[d.reason] || 0) + 1;
  console.log(`[clean-programme-summaries] ${dryRun ? 'dry-run' : 'written'}: ${inputStatements} statements checked, ${keptStatements} kept, ${dropped.length} dropped, ${topicsSetToUntreated.length} topics set to "Nicht behandelt".`);
  console.log(`[clean-programme-summaries] drop reasons: ${JSON.stringify(reasonCounts)}`);
  if (topicsSetToUntreated.length) console.log(`[clean-programme-summaries] Nicht behandelt: ${topicsSetToUntreated.join(', ')}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((e) => {
    console.error('[clean-programme-summaries] Fehler:', e?.message || e);
    process.exit(1);
  });
}
