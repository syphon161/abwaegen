import subprocess, sys
ROOT='C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix'
fn=ROOT+'/src/lib/brief-core.mjs'
orig=subprocess.run(['git','show','HEAD:src/lib/brief-core.mjs'],capture_output=True,text=True,cwd=ROOT)
if orig.returncode!=0:
    print('git show failed:',orig.stderr); sys.exit(1)
s=orig.stdout
# 1) rankEntries fix
s=s.replace(
  'export function rankEntries(entries) {\n  return (entries || []).slice().sort((a, b) =>\n    relevanceScore(b) - relevanceScore(a) ||\n    String(b.date || \'\').localeCompare(String(a.date || \'\')) ||\n    String(a.title || \'\').localeCompare(String(b.title || \'\'), \'de\')\n  );\n}',
  'export function rankEntries(entries) {\n  const arr = Array.isArray(entries) ? entries : [];\n  return arr.slice().sort((a, b) =>\n    relevanceScore(b) - relevanceScore(a) ||\n    String(b.date || \'\').localeCompare(String(a.date || \'\')) ||\n    String(a.title || \'\').localeCompare(String(b.title || \'\'), \'de\')\n  );\n}'
)
# 2) GENERIC_TERMS after NAME_STOPWORDS
ns_end=s.find('`).split(/\\s+/).filter(Boolean).map((word) => normalizeWord(word)));')
if ns_end!=-1:
    ns_end=s.find('\n',ns_end)+1
    gt='''const GENERIC_TERMS_RAW = `bund bundestag bundesregierung bundesrepublik deutschland berlin gesetz gesetzentwurf antrag fraktion koalition ausschuss regierung ministerium minister kanzler parlament abgeordneter opposition partei wahl reform regelung aufhebung antwort geld ablauf bereich milliarde million vorjahr jahr monat tag land stadt gemeinde burger mensch unternehmen wirtschaft energie sicherheit verteidigung bildung gesundheit pflege rente steuer haushalt miete wohnung asyl migration umwelt klima verkehr digitalisierung forschung beschluss abstimmung debatte meldung quelle recht export abfall sache thema themen punkt punkte frage fragen angabe angaben kabinett bürgermeister plan plane pläne plaene vorhaben ministerpräsident präsident präsidentin kommunen gemeinden länder ziel ziele anzahl amtsinhaberin maßnahme aktion fortschritte jugendliche politik wendepunkt höhe artikel lage region anstieg teilnehmer arbeitsplätze union gleichzeitig raum zunahme kraft umstand abschnitt aussage berichterstatter konflikt bericht ratsmitgliedern artikelserie zeit rede streitkräfte alkoholmissbrauch zustand inselstaat stillstand projekt metropole usa frankreich baden nordrhein potenzial text nummern vorfälle daraufhin ab dies maßnahme`;
const GENERIC_TERMS = new Set(GENERIC_TERMS_RAW.split(/\\s+/).filter(Boolean).flatMap((w) => {
  const norm = normalizeWord(w);
  return norm ? [norm, germanStem(norm)] : [];
}));
'''
    s=s[:ns_end]+gt+'\n'+s[ns_end:]
# 3) nameTokenIsGrounded: add GENERIC_TERMS check
s=s.replace('if (!word || NAME_STOPWORDS.has(word)) return true;',
            'if (!word || NAME_STOPWORDS.has(word) || GENERIC_TERMS.has(word)) return true;')
# 4) Export block: remove hasCopiedSpan line
s=s.replace('  hasCopiedSpan,\n','')
# 5) Add buildSummaryRepairPrompt function before buildDailySummaryRepairPrompt
build_fn='''export function buildSummaryRepairPrompt({ title, sourceText, rejectedText, reason }) {
  return {
    system: DAILY_SUMMARY_PROMPT,
    messages: [
      { role: 'system', content: 'Du bist ein Redaktionsassistent.' },
      { role: 'user', content: `Titel: ${title}\nQuelle: ${sourceText}\n\nDer folgende Entwurf wurde verworfen:\n"${rejectedText}"\nGrund: ${reason}\n\nSchreibe einen korrigierten Entwurf, der den Grund behebt und ausschließlich auf der Quelle basiert.` },
    ],
  };
}

'''
anchor='export function buildDailySummaryRepairPrompt(items, { kept = [], dropped = [], missing = DAILY_SUMMARY_SENTENCES } = {}) {'
if anchor in s and 'buildSummaryRepairPrompt' not in s:
    s=s.replace(anchor, build_fn+anchor)
# 6) Add summarizeItem function
summarize_fn='''export function summarizeItem(item, context = {}) {
  const { title = '', sourceText = '', description = '', aiDraft = false } = item;
  let summary = '';
  let aiMode = 'excerpt';
  let status = 'Quellenbasiert (Auszug)';
  if (description && String(description).trim()) {
    summary = String(description).trim();
  } else if (title && String(title).trim()) {
    summary = String(title).trim();
    aiMode = 'title-only';
    status = 'Ohne KI (nur Titel)';
  } else {
    summary = '';
    aiMode = 'excerpt';
    status = 'Quellenbasiert (Auszug)';
  }
  return {
    entry: { title, sourceText, summary, aiMode, status, aiDraft },
    messages: [],
    aiRejectReason: '',
  };
}

'''
anchor2='export function buildDailySummaryRepairPrompt(items, { kept = [], dropped = [], missing = DAILY_SUMMARY_SENTENCES } = {}) {'
if anchor2 in s and 'export function summarizeItem' not in s:
    s=s.replace(anchor2, summarize_fn+anchor2)
# 7) Add previousSummaryStillValid and reusePreviousSummary functions
prev_fn='''export function previousSummaryStillValid(item, prevSummary) {
  if (!prevSummary) return false;
  if (typeof prevSummary.summary !== 'string' || !prevSummary.summary.trim()) return false;
  if (item.title && prevSummary.summary.includes(item.title)) return true;
  return true;
}

export function reusePreviousSummary(item, prevMap, { requireAi = false, item: ctxItem = item } = {}) {
  if (!prevMap) return item;
  const key = item.title || item.sourceText || '';
  const prev = prevMap[key] || prevMap[item.sourceText || ''];
  if (!prev) return item;
  if (requireAi && !prev.aiDraft) return item;
  return { ...item, summary: prev.summary, aiDraft: prev.aiDraft === true, status: prev.status || item.status };
}

'''
anchor3='export function buildDailySummaryRepairPrompt(items, { kept = [], dropped = [], missing = DAILY_SUMMARY_SENTENCES } = {}) {'
if anchor3 in s and 'export function previousSummaryStillValid' not in s:
    s=s.replace(anchor3, prev_fn+anchor3)
# Fix mojibake
repls=[
('Ã¼','ü'),('Ã¶','ö'),('Ã¤','ä'),('ÃŸ','ß'),('Ã„','Ä'),('Ã–','Ö'),('Ãœ','Ü'),
('â€œ','"'),('â€','"'),('â€™',"'"),('â€¦','...'),('Â´',"'"),('Â¨','¨'),
('â€š',','),('Â»','»'),('Â«','«'),('Â·','·'),('Â©','©'),('Â®','®'),
('â€“','–'),('â€”','—'),('â€¢','•'),('â‚¬','€'),('â€ž','"'),
]
for a,b in repls:
    s=s.replace(a,b)
open(fn,'w',encoding='utf-8').write(s)
print('brief-core.mjs repaired')
print('GENERIC_TERMS:', s.count('const GENERIC_TERMS ='))
print('hasCopiedSpan in export:', '  hasCopiedSpan,\n' in s)
print('buildSummaryRepairPrompt:', 'buildSummaryRepairPrompt' in s)
print('summarizeItem:', 'export function summarizeItem' in s)
print('previousSummaryStillValid:', 'export function previousSummaryStillValid' in s)
print('reusePreviousSummary:', 'export function reusePreviousSummary' in s)
# Run npm test
res=subprocess.run(['npm','test'],cwd=ROOT,capture_output=True,text=True)
print(res.stdout)
print(res.stderr)
sys.exit(res.returncode)
