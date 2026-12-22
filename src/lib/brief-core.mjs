export const FEEDS = [
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/hib.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - heute im Bundestag (hib)' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/aktuellethemen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Aktuelle Themen' },
  { url: 'https://www.bundestag.de/static/appdata/includes/rss/pressemitteilungen.rss', tag: 'Bundestag', sourceLabel: 'Deutscher Bundestag - Pressemitteilungen' },
  { url: 'https://www.tagesschau.de/xml/rss2', tag: 'tagesschau', sourceLabel: 'Tagesschau - Aktuelle Meldungen' },
  { url: 'https://www.zdf.de/nachrichten/rss', tag: 'zdf', sourceLabel: 'ZDF - Nachrichten' },
  { url: 'https://www.spiegel.de/rss/schwer-punkt', tag: 'spiegel', sourceLabel: 'Spiegel - Aktuelle Berichterstattung' },
  // Offizielle Quell-Feeds (optional, ausgewogen)
  { url: 'https://www.bundesregierung.de', tag: 'bundesregierung', sourceLabel: 'Bundesregierung', type: 'official' },
  { url: 'https://www.bundesrat.de', tag: 'bundesrat', sourceLabel: 'Bundesrat', type: 'official' },
  { url: 'https://www.bundesverfassungsgericht.de', tag: 'verfassungsgericht', sourceLabel: 'Bundesverfassungsgericht', type: 'official' },
  { url: 'https://www.destatis.de', tag: 'destatis', sourceLabel: 'Statistisches Bundesamt', type: 'official' },
  { url: 'https://www.bundesrechnungshof.de', tag: 'bundesrechnungshof', sourceLabel: 'Bundesrechnungshof', type: 'official' },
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

// Category priority: Beschlüsse > Abstimmungen > Gesetze > Regierungsentscheidungen > Gerichtsentscheidungen > Debatten
const CATEGORY_PRIORITY = {
  'abstimmung': 1,
  'gesetz': 2,
  'regierung': 3,
  'gerichtsentscheidung': 4,
  'debatte': 5,
  'kleine-anfrage': 6,
  'meldung': 7,
};

// New category for termine (appointments) - these go to "Termine der Woche"
const CATEGORY_TERMINE = 'termine';

// Category descriptions in German
function categoryDescription(category) {
  const descriptions = {
    'abstimmung': 'Entscheidung über einen konkreten Antrag oder eine Vorlage',
    'gesetz': 'Neue Gesetze oder Gesetzesänderungen',
    'regierung': 'Entscheidungen der Bundesregierung oder Minister',
    'debatte': 'Themen, die im Parlament beraten werden',
    'kleine-anfrage': 'Kleine Anfragen an die Regierung',
    'meldung': 'Kurze Meldungen und Informationen',
    'termine': 'Termine und Veranstaltungen (kommen nicht in "Heute", sondern in "Termine der Woche")',
  };
  return descriptions[category] || '';
}

// Priority order for sorting: higher number = higher priority
function categoryPriority(category) {
  return CATEGORY_PRIORITY[category] || 999;
}

// Relevance filter: determines if an item should appear "Heute" or be bundled under "Termine der Woche"
// Terminhinweise, Bildtermine and Protokollmeldungen should NOT appear in "Heute"
function shouldAppearToday(category, title, description) {
  const lowerTitle = (title || '').toLowerCase();
  const lowerDesc = (description || '').toLowerCase();
  
  // Terminhinweise and Bildtermine should NOT appear in "Heute"
  const termineIndicators = [
    /medienöffentliche termine/i,
    /bildtermin/i,
    /termine der woche/i,
    /öffentliche termine/i,
    /presstermin/i,
    /terminhinweis/i,
  ];
  
  for (const indicator of termineIndicators) {
    if (indicator.test(lowerTitle) || indicator.test(lowerDesc)) {
      return false; // Should NOT appear today, go to "Termine der Woche"
    }
  }
  
  // For other categories, check priority
  return true;
}

// Classification function: determines the category of a feed item
function classifyCategory(title, description) {
  const t = `${title} ${description}`.toLowerCase();
  
  // Check for termine first
  if (/termin|terminanhalt|bildtermine?/i.test(t)) {
    return CATEGORY_TERMINE;
  }
  
  // Check for Kleine Anfrage
  if (/kleine anfrage/i.test(t)) return 'kleine-anfrage';
  
  // Check for abstimmung
  if (/abstimm|namentlich|angenommen|abgelehnt|beschlossen/.test(t)) return 'abstimmung';
  
  // Check for gesetz
  if (/gesetz|gesetzentwurf|verabschied|beschluss/.test(t)) return 'gesetz';
  
  // Check for regering
  if (/regierung|bundeskabinett|minister|bundesregierung/.test(t)) return 'regierung';
  
  // Check for debatte
  if (/debatte|plenum|beratung|erste lesung|zweite lesung|dritte lesung/.test(t)) return 'debatte';
  
  // Default to meldung
  return 'meldung';
}

// Priority order for sorting: higher number = higher priority
// Priority order: Beschlüsse, Abstimmungen, Gesetze, Regierungsentscheidungen, Gerichtsentscheidungen, Debatten
// We use the CATEGORY_PRIORITY object above

// Maximum entries per day
const MAX_ENTRIES_PER_DAY = 8;

// Maximum termine entries per week section
const MAX_TERMINE_ENTRIES = 5;

// Function to filter and categorize feed items with relevance filtering
function filterAndCategorizeItems(itemsBySource) {
  // Collect all items
  const allItems = [];
  
  for (const [sourceTag, items] of Object.entries(itemsBySource)) {
    for (const item of items) {
      const category = classifyCategory(item.title || '', item.description || '');
      const appearanceToday = shouldAppearToday(category, item.title || '', item.description || '');
      
      allItems.push({
        ...item,
        category,
        appearanceToday,
      });
    }
  }
  
  // Separate termine from other categories
  const termineItems = allItems.filter(i => i.category === CATEGORY_TERMINE);
  const otherItems = allItems.filter(i => i.category !== CATEGORY_TERMINE);
  
  // Process termine items: bundle them under "Termine der Woche"
  const bundledTermine = bundleTermineItems(terminenItems);
  
  // Filter other items: only those that should appear today
  const todayItems = otherItems.filter(i => i.appearanceToday);
  
  // Sort by category priority, then by date desc, then by title
  todayItems.sort((a, b) => {
    const catPriority = categoryPriority(b.category) - categoryPriority(a.category);
    if (catPriority !== 0) return catPriority;
    return String(b.date).localeCompare(String(a.date)) || String(a.title).localeCompare(String(b.title));
  });
  
  // Take max 8 entries per day from today items
  const limitedToday = todayItems.slice(0, MAX_ENTRIES_PER_DAY);
  
  // Bundle termine entries - limit to MAX_TERMINE_ENTRIES
  const limitedTermine = bundledTermine.slice(0, MAX_TERMINE_ENTRIES);
  
  // Combine: limited today items first, then termine
  // But we need to ensure max 8 total per day
  // We'll return both bundles separately; the UI will handle the display
  
  return {
    todayItems: limitedToday,
    termineBundles: [limitedTermine],
    allCategories: Object.values(CATEGORY_PRIORITY),
  };
}

// Bundle termine items into a weekly section
function bundleTermineItems(terminenItems) {
  // Group by week
  const weekGroups = {};
  
  for (const item of terminenItems) {
    const date = item.date || new Date().toISOString().slice(0, 10);
    const weekKey = `KW${getWeekNumber(new Date(date))}`;
    
    if (!weekGroups[weekKey]) {
      weekGroups[weekKey] = [];
    }
    weekGroups[weekKey].push(item);
  }
  
  // Create bundles: one per week, limited entries
  const bundles = [];
  const weekKeys = Object.keys(weekGroups).sort();
  
  for (const weekKey of weekKeys) {
    const items = weekGroups[weekKey];
    // Take up to MAX_TERMINE_ENTRIES from this week
    const limited = items.slice(0, MAX_TERMINE_ENTRIES);
    bundles.push({
      week: weekKey,
      items: limited,
    });
  }
  
  // If no bundles, create a generic one
  if (bundles.length === 0 && terminenItems.length > 0) {
    bundles.push({
      week: 'aktuelle woche',
      items: terminenItems.slice(0, MAX_TERMINE_ENTRIES),
    });
  }
  
  return bundles;
}

// Get week number from date
function getWeekNumber(d) {
  const date = new Date(d);
  const jan1 = new Date(date.getFullYear(), 0, 1);
  return Math.floor((((date - jan1) / 86400000) + jan1.getDay() + 1) / 7);
}

// Generate a summary for termine items
function generateTermineSummary(item) {
  // Create a short summary from title and description
  const text = `${item.title || ''} ${item.description || ''}`.trim();
  return clampToSentences(text, 1, 200);
}

// Export all needed functions
export {
  CATEGORY_PRIORITY,
  categoryDescription,
  categoryPriority,
  MAX_ENTRIES_PER_DAY,
  MAX_TERMINE_ENTRIES,
  shouldAppearToday,
  classifyCategory,
  filterAndCategorizeItems,
  bundleTermineItems,
  generateTermineSummary,
  extractiveFallbackSummary,
};

// Summarization via Workers AI binding (env.AI) or extractive fallback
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
  return clampToSentences(stripBiasPhrases(String(text || '')), 3);
}

export async function summarizeItem(item, feed, env = {}) {
  const sourceText = normalizeForMatch(`${item.title || ''}. ${item.description || ''}`);
  if (!sourceText || sourceText.length < 20) return { ok: false, reason: 'Quelltext zu kurz' };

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
    summary = extractiveFallbackSummary(sourceText, 3);
    mode = 'extractive-fallback';
  }

  summary = clampToSentences(stripBiasPhrases(normalizeForMatch(summary)), 3);
  if (!summary) return { ok: false, reason: 'Leere Zusammenfassung' };

  const grounded = summaryIsGrounded(summary, sourceText);
  if (!grounded.ok) {
    if (mode !== 'extractive-fallback') {
      const fallback = clampToSentences(extractiveFallbackSummary(sourceText, 3), 3);
      const gf = summaryIsGrounded(fallback, sourceText);
      if (fallback && gf.ok) { summary = fallback; mode = 'extractive-fallback-after-ai-reject'; }
      else return { ok: false, reason: grounded.reason };
    } else {
      return { ok: false, reason: grounded.reason };
    }
  }

  const date = item.date || new Date().toISOString().slice(0, 10);
  return {
    ok: true,
    entry: {
      id: `auto-${slug(item.link || item.title).slice(0, 60)}`,
      date,
      title: item.title || 'Meldung',
      summary,
      why: 'Offizielle Parlamentsquelle. Zusammenfassung ist ein KI-Entwurf und muss mit der Originalmeldung geprüft werden.',
      status: 'KI-Entwurf (quellenbasiert)',
      lastChecked: date,
      sources: [{ label: feed.sourceLabel, url: item.link, date }],
      tags: [feed.tag, 'Automatisch', 'KI-Entwurf'],
      auto: true,
      aiDraft: true,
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
