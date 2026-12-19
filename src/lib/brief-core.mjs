export const FEEDS = [
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - heute im Bundestag (hib)' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/aktuellethemen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Aktuelle Themen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/pressemitteilungen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Pressemitteilungen' },
];

export const AI_MODEL = '@cf/meta/llama-3.1-8b-instruct';
export const SYSTEM_PROMPT = [
  'Du fasst politische Meldungen neutral zusammen.',
  'Strenge Regeln:',
  '- Keine Wertung.',
  '- Keine Adjektive mit Bias.',
  '- Nur Inhalte aus dem Quelltext.',
  '- Keine Zahlen erfinden.',
  '- Keine Namen erfinden.',
  '- Maximal 3 kurze Sätze.',
  '- Deutsch.',
  '- Wenn der Quelltext zu wenig enthält: gib nur die sicher belegten Fakten aus dem Quelltext wieder.',
].join('\n');

function decodeEntities(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(tag, xml) {
  const m = xml.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'i'));
  return m ? decodeEntities(m[1]) : '';
}

export function parseRss(xml) {
  const items = [];
  const parts = String(xml).split(/<item>/i).slice(1);
  for (const part of parts) {
    const block = part.split(/<\/item>/i)[0];
    const title = pick('title', block);
    const link = pick('link', block);
    const description = pick('description', block);
    const pubDateRaw = pick('pubDate', block) || pick('dc:date', block);
    let date = '';
    if (pubDateRaw) {
      const d = new Date(pubDateRaw);
      if (!Number.isNaN(d.getTime())) date = d.toISOString().slice(0, 10);
    }
    if (!date) {
      const m = pubDateRaw.match(/(\d{4}-\d{2}-\d{2})/);
      if (m) date = m[1];
    }
    items.push({ title, link, description, date });
  }
  return items;
}

export function slug(s) {
  return String(s).toLowerCase().replace(/https?:\/\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

function splitSentences(text) {
  const safe = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b(\d{1,2})\./g, '$1<dot>')
    .replace(/\b(z\.\s*B|u\.\s*a|Nr|Dr|Prof|Abs|Art|bzw|ca|vgl)\./gi, '$1<dot>');
  return safe
    .split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9"\(])/)
    .map((s) => s.replace(/<dot>/g, '.').trim())
    .filter(Boolean);
}

function clampToSentences(text, max = 3, maxChars = 420) {
  const sentences = splitSentences(text);
  let out = sentences.length === 0 ? String(text || '').trim() : sentences.slice(0, max).join(' ');
  if (out.length > maxChars) {
    const parts = splitSentences(out);
    out = '';
    for (const p of parts) {
      const next = out ? out + ' ' + p : p;
      if (next.length <= maxChars) out = next; else break;
    }
    if (!out) out = String(text || '').slice(0, maxChars - 1).trimEnd() + '.';
  }
  return out.trim();
}

function normalizeForMatch(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function extractNumbers(text) {
  const matches = String(text || '').match(/\b\d{1,3}(?:[.\s]\d{3})*(?:,\d+)?|\b\d+(?:[.,]\d+)?\b/g) || [];
  return [...new Set(matches.map((m) => m.trim()).filter(Boolean))];
}

function extractNameCandidates(text) {
  const out = new Set();
  const s = String(text || '');
  const re = /\b([A-ZÄÖÜ][a-zäöüß]{2,}(?:[- ][A-ZÄÖÜ][a-zäöüß]{2,}){0,2})\b/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const token = m[1].trim();
    const ignore = new Set(['Der', 'Die', 'Das', 'Ein', 'Eine', 'Bundestag', 'Deutschland', 'Berlin', 'Quelle', 'Meldung', 'Thema', 'Hintergrund', 'Deutscher', 'Deutsche']);
    if (ignore.has(token)) continue;
    out.add(token);
  }
  return [...out];
}

function sourceContains(sourceText, value) {
  const src = normalizeForMatch(sourceText);
  const val = normalizeForMatch(value);
  if (!val) return true;
  if (src.includes(val)) return true;
  const numSrc = src.replace(/\s/g, '');
  const numVal = val.replace(/\s/g, '');
  if (/\d/.test(val) && numSrc.includes(numVal)) return true;
  return false;
}

export function summaryIsGrounded(summary, sourceText) {
  const numbers = extractNumbers(summary);
  for (const n of numbers) {
    if (!sourceContains(sourceText, n)) return { ok: false, reason: `Zahl nicht im Quelltext: ${n}` };
  }
  const names = extractNameCandidates(summary);
  for (const name of names) {
    if (!sourceContains(sourceText, name)) return { ok: false, reason: `Name/Begriff nicht im Quelltext: ${name}` };
  }
  return { ok: true };
}

function stripBiasPhrases(text) {
  let s = String(text || '');
  const patterns = [
    /\bsehr wichtig\b/gi, /\bleider\b/gi, /\bzum Glück\b/gi, /\bskandalös\b/gi, /\bproblematisch\b/gi,
    /\berfolgreich\b/gi, /\bgescheitert\b/gi, /\bhistorisch\b/gi, /\bdramatisch\b/gi, /\bmassiv\b/gi,
  ];
  for (const p of patterns) s = s.replace(p, '').replace(/\s{2,}/g, ' ').trim();
  return s;
}

function extractiveFallbackSummary(sourceText, maxSentences = 2) {
  const cleaned = normalizeForMatch(sourceText);
  const sentences = splitSentences(cleaned);
  if (sentences.length === 0) return cleaned.slice(0, 280);
  const picked = [];
  for (const sentence of sentences) {
    if (picked.length >= maxSentences) break;
    if (sentence.length < 20) continue;
    picked.push(sentence);
  }
  const out = (picked.length ? picked : sentences.slice(0, maxSentences)).slice(0, maxSentences).join(' ');
  return out.trim();
}

export function detectCategory(title = '', description = '', url = '') {
  const t = `${title} ${description} ${url}`.toLowerCase();
  if (/kleine anfrage/.test(t)) return 'kleine-anfrage';
  if (/abstimm|namentlich|angenommen|abgelehnt|beschlossen/.test(t)) return 'abstimmung';
  if (/gesetz|gesetzentwurf|verabschied|beschluss/.test(t)) return 'gesetz';
  if (/regierung|bundeskabinett|minister|bundesregierung/.test(t)) return 'regierung';
  if (/debatte|plenum|beratung|erste lesung|zweite lesung|dritte lesung/.test(t)) return 'debatte';
  return 'meldung';
}

export function detectFaction(title = '', description = '') {
  const t = `${title} ${description}`.toLowerCase();
  const map = [
    ['AfD', /\bafd\b|afd-fraktion|alternative für deutschland/i],
    ['SPD', /\bspd\b|spd-fraktion|sozialdemokrat/i],
    ['CDU/CSU', /\bcdu\b|\bcsu\b|union|cdu\/csu|unionsfraktion/i],
    ['Bündnis 90/Die Grünen', /grüne|gruene|bündnis 90/i],
    ['Die Linke', /\bdie linke\b|linksfraktion|gruppe die linke/i],
    ['FDP', /\bfdp\b/i],
    ['BSW', /\bbsw\b|sahra wagenknecht/i],
    ['fraktionslos', /fraktionslos/i],
  ];
  for (const [name, re] of map) if (re.test(t)) return name;
  return null;
}

function relevanceFor(category) {
  switch (category) {
    case 'gesetz': return 'Kann verbindliche Regeln ändern, wenn das Verfahren abgeschlossen wird.';
    case 'abstimmung': return 'Zeigt, wie über einen konkreten Antrag oder eine Vorlage entschieden wurde.';
    case 'regierung': return 'Kann politische Umsetzung oder Verwaltungspraxis beeinflussen.';
    case 'debatte': return 'Zeigt, welche Themen im Parlament beraten werden.';
    case 'kleine-anfrage': return 'Kleine Anfrage: Die Regierung liefert Informationen auf Anfrage einer Fraktion.';
    default: return 'Offizielle Parlamentsmeldung mit möglicher politischer Relevanz.';
  }
}

export async function summarizeWithWorkersAi(aiBinding, sourceText, title) {
  const input = `Titel: ${title}\nQuelltext: ${sourceText}`;
  const result = await aiBinding.run(AI_MODEL, {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: input }
    ],
    temperature: 0.1,
    max_tokens: 220,
  });
  const text = typeof result?.response === 'string'
    ? result.response
    : (Array.isArray(result?.result) ? result.result.join(' ') : (result?.result?.response || JSON.stringify(result)));
  return clampToSentences(stripBiasPhrases(String(text || '')), 3, 420);
}

export async function summarizeItem(item, feed, env = {}) {
  const sourceText = normalizeForMatch(`${item.title || ''}. ${item.description || ''}`);
  if (!sourceText || sourceText.length < 20) return { ok: false, reason: 'Quelltext zu kurz' };

  const category = detectCategory(item.title || '', item.description || '', item.link || '');
  const faction = detectFaction(item.title || '', item.description || '');

  let summary = null;
  let mode = 'extractive-fallback';

  if (env?.AI && typeof env.AI.run === 'function') {
    try {
      summary = await summarizeWithWorkersAi(env.AI, sourceText, item.title || '');
      mode = 'workers-ai-binding';
    } catch (e) {
      console.warn('[brief] Workers AI binding fehlgeschlagen:', e?.message || e);
    }
  }

  if (!summary) {
    summary = extractiveFallbackSummary(sourceText, 2);
    mode = 'extractive-fallback';
  }

  summary = clampToSentences(stripBiasPhrases(normalizeForMatch(summary)), 2, 360);
  if (!summary) return { ok: false, reason: 'Leere Zusammenfassung' };

  const grounded = summaryIsGrounded(summary, sourceText);
  if (!grounded.ok) {
    if (mode !== 'extractive-fallback') {
      const fallback = clampToSentences(extractiveFallbackSummary(sourceText, 2), 2, 360);
      const gf = summaryIsGrounded(fallback, sourceText);
      if (fallback && gf.ok) { summary = fallback; mode = 'extractive-fallback-after-ai-reject'; }
      else return { ok: false, reason: grounded.reason };
    } else {
      return { ok: false, reason: grounded.reason };
    }
  }

  const date = item.date || new Date().toISOString().slice(0, 10);
  const aiUsed = mode === 'workers-ai-binding';
  const tags = [feed.tag, 'Automatisch'];
  if (category === 'kleine-anfrage') tags.push('Kleine Anfrage');
  if (category === 'abstimmung') tags.push('Abstimmung');
  if (category === 'gesetz') tags.push('Gesetz');
  if (category === 'regierung') tags.push('Regierung');
  if (category === 'debatte') tags.push('Debatte');
  if (faction) tags.push(faction);
  if (aiUsed) tags.push('KI-Entwurf');

  return {
    ok: true,
    entry: {
      id: `auto-${slug(item.link || item.title).slice(0, 60)}`,
      date,
      title: item.title || 'Meldung',
      what: summary,
      why: relevanceFor(category),
      summary,
      category,
      faction: faction || null,
      vote: category === 'abstimmung' ? { status: 'nicht angegeben', byFaction: [] } : null,
      status: aiUsed ? 'KI-Entwurf (quellenbasiert)' : 'Quellenbasiert (Auszug)',
      lastChecked: date,
      sources: [{ label: feed.sourceLabel, url: item.link, date }],
      tags,
      auto: true,
      aiDraft: aiUsed,
      aiMode: mode,
    }
  };
}

export async function fetchFeed(feed) {
  const res = await fetch(feed.url, { headers: { 'accept': 'application/rss+xml, application/xml, text/xml, */*' } });
  if (!res.ok) throw new Error(`Feed ${feed.url} failed: ${res.status}`);
  const xml = await res.text();
  return { feed, items: parseRss(xml) };
}
