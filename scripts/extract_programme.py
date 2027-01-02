import json, re, os, sys
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path('.')
META = json.loads((ROOT/'src/data/programme.json').read_text(encoding='utf-8'))
PARTIES = {p['id']: p for p in META['parties']}
BIAS = json.loads((ROOT/'data/bias-woerter.json').read_text(encoding='utf-8'))
BIAS_WORDS = [w.strip() for w in BIAS.get('words',[]) if w and w.strip()]

TOPICS = [
  ('wirtschaft', 'Wirtschaft & Arbeit', ['wirtschaft','arbeit','arbeitsmarkt','steuer','steuern','unternehmen','mittelstand','industrie','handel','haushalt','wachstum','tarif','lohn','löhne','jobs','beschäftigung','finanz','investition','schuldenbremse']),
  ('migration', 'Migration & Integration', ['migration','asyl','flucht','einwanderung','integration','abschieb','grenze','aufenthalt','schutzsuchende','einbürgerung','zuwanderung','geflüchtete','rückführung']),
  ('klima', 'Klima & Energie', ['klima','energie','erneuerbar','co2','kohlenstoff','emission','wärme','strom','energiewende','verkehrswende','umwelt','tempolimit','klimaschutz','fossil']),
  ('soziales', 'Soziales & Rente', ['rente','sozial','bürgergeld','grundsicherung','armut','pflege','gesundheit','familie','kindergrundsicherung','wohngeld','mindestlohn','alterssicherung']),
  ('sicherheit', 'Innere Sicherheit', ['innere sicherheit','polizei','kriminal','straftat','bundeswehr','verteidigung','extremismus','gewalt','justiz','terror','nachrichtendienst']),
  ('wohnen', 'Wohnen & Bauen', ['wohnen','miete','miet','wohnungsbau','wohnraum','sozialwohnung','immobilien','heizung','grundsteuer','bau','mietpreisbremse','wohnung']),
  ('europa', 'Europa & Außenpolitik', ['europa','europäische union','außenpolitik','nato','ukraine','russland','völkerrecht','international','handelspolitik','eu ']),
  ('bildung_digitalisierung', 'Bildung & Digitalisierung', ['bildung','schule','kita','universität','hochschule','ausbildung','digital','digitalisierung','forschung','internet','künstliche intelligenz','ki ']),
]

class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts=[]; self._skip=False
    def handle_starttag(self, tag, attrs):
        if tag in ('script','style','noscript'): self._skip=True
        if tag in ('p','div','li','h1','h2','h3','h4','br','tr'): self.parts.append('\n')
    def handle_endtag(self, tag):
        if tag in ('script','style','noscript'): self._skip=False
        if tag in ('p','div','li','h1','h2','h3','h4','tr'): self.parts.append('\n')
    def handle_data(self, data):
        if not self._skip: self.parts.append(data)
    def text(self):
        t=''.join(self.parts)
        t=t.replace('\xa0',' ')
        t=re.sub(r'[ \t]+',' ',t)
        t=re.sub(r'\n{3,}','\n\n',t)
        return t.strip()

def extract_pdf_pages(path):
    from pypdf import PdfReader
    reader = PdfReader(str(path))
    pages=[]
    for i, page in enumerate(reader.pages, start=1):
        try:
            txt = page.extract_text() or ''
        except Exception:
            txt = ''
        txt = txt.replace('\xa0',' ')
        txt = re.sub(r'[ \t]+',' ', txt)
        txt = re.sub(r'\n{3,}','\n\n', txt).strip()
        if txt:
            pages.append({'page': i, 'text': txt})
    return pages

def extract_html_pages(path):
    html = Path(path).read_text(encoding='utf-8', errors='ignore')
    p = TextExtractor(); p.feed(html); t=p.text()
    chunks=[]
    buf=''
    for para in re.split(r'\n{2,}', t):
        para=para.strip()
        if not para: continue
        if len(buf) + len(para) > 1800 and buf:
            chunks.append(buf.strip())
            buf=para
        else:
            buf = (buf + '\n' + para).strip() if buf else para
    if buf: chunks.append(buf.strip())
    return [{'page': i+1, 'text': c} for i,c in enumerate(chunks) if len(c) > 40]

def load_pages(meta):
    local = ROOT / meta['localFile']
    if not local.exists():
        return []
    if meta.get('format') == 'pdf' or local.suffix.lower()=='.pdf':
        return extract_pdf_pages(local)
    return extract_html_pages(local)

def norm(s):
    return re.sub(r'\s+',' ', str(s)).strip()

def has_bias(text):
    t = str(text)
    for w in BIAS_WORDS:
        pattern = r'(^|[^\wÄÖÜäöüß])' + re.escape(w).replace(r'\ ', r'\s+') + r'(?=[^\wÄÖÜäöüß]|$)'
        m = re.search(pattern, t, re.I)
        if m:
            matched = m.group(0).strip()
            # ignore ALLCAPS acronyms
            if matched.isupper() and len(matched) >= 2:
                continue
            return w
    return None

def split_sentences(text):
    text = norm(text.replace('\n',' '))
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„"\'(])', text)
    out=[]
    for p in parts:
        p=norm(p)
        if len(p) < 40: continue
        if len(p) > 260:
            cut = p[:257]
            m = re.search(r'(.+[;:,])\s+\S+$', cut)
            if m and len(m.group(1)) >= 80:
                p = m.group(1).rstrip(';:,') + '…'
            else:
                p = cut.rsplit(' ',1)[0] + '…'
        out.append(p)
    return out

MONEY_RE = re.compile(r'(\d[\d\.,]*\s*(Milliarden|Millionen|Mrd\.?|Mio\.?|Euro|€|Prozent|%))', re.I)

def find_money(text):
    m = MONEY_RE.search(text)
    if not m: return None
    return norm(m.group(0))

def score_page(text, keywords):
    t = text.lower()
    score = 0
    for kw in keywords:
        k = kw.lower()
        if k in t:
            score += t.count(k) * (2 if ' ' in k else 1)
    return score

def pick_statements(pages, keywords, max_n=3):
    scored = []
    for p in pages:
        s = score_page(p['text'], keywords)
        if s > 0:
            scored.append((s, p))
    scored.sort(key=lambda x: (-x[0], x[1]['page']))
    picked = []
    seen = set()
    for _, p in scored[:18]:
        for sent in split_sentences(p['text']):
            sl = sent.lower()
            if not any(kw.lower() in sl for kw in keywords):
                continue
            if any(bad in sl for bad in ['inhalt', 'inhaltsverzeichnis', 'seite ', 'kapitel ', 'abbildung', 'impressum']):
                continue
            if has_bias(sent):
                continue
            key = re.sub(r'\W+','',sl)[:80]
            if key in seen: continue
            seen.add(key)
            money = find_money(sent)
            picked.append({'page': p['page'], 'text': sent, 'money': money})
            if len(picked) >= max_n: return picked
    return picked

def make_statement_text(sent, page, money, source_label):
    money_note = money if money else 'nicht beziffert'
    base = sent.rstrip()
    suffix = f" (S. {page}; Kosten/Finanzierung: {money_note}; Quelle: {source_label})"
    max_base = 260 - len(suffix)
    if max_base < 60:
        suffix = f" (S. {page}; Kosten/Finanzierung: {money_note})"
        max_base = 260 - len(suffix)
    if len(base) > max_base:
        cut = base[:max_base-1]
        cut = cut.rsplit(' ',1)[0]
        base = cut.rstrip(' ,;:') + '…'
    return base + suffix

def source_label(meta):
    return meta.get('title') or meta.get('name')

def build_party(meta):
    pages = load_pages(meta)
    topics = {}
    for tid, label, keywords in TOPICS:
        stmts = pick_statements(pages, keywords, max_n=2)
        if not stmts:
            topics[tid] = {
                'label': label,
                'status': 'Nicht behandelt',
                'statements': [],
                'note': 'Im extrahierten Programmtext keine eindeutige Passage zum Thema gefunden.'
            }
        else:
            out=[]
            for st in stmts:
                text = make_statement_text(st['text'], st['page'], st['money'], meta.get('name'))
                out.append({
                    'text': text,
                    'page': st['page'],
                    'source': meta.get('url'),
                    'sourceLabel': source_label(meta),
                    'sourceDate': meta.get('retrievedAt'),
                    'financing': st['money'] if st['money'] else 'nicht beziffert'
                })
            topics[tid] = {
                'label': label,
                'status': 'Aus Programm extrahiert',
                'statements': out
            }
    return {
        'id': meta['id'],
        'name': meta.get('name'),
        'programTitle': meta.get('title'),
        'programYear': meta.get('year'),
        'programUrl': meta.get('url'),
        'programFile': meta.get('localFile'),
        'sourcePage': meta.get('sourcePage'),
        'retrievedAt': meta.get('retrievedAt'),
        'topics': topics,
        'extraction': {
            'method': 'Deterministische Textextraktion pro Seite (ohne KI); thematische Zuordnung per Schlüsselwörter; Auszug als Originalsatz/Satzausschnitt mit Seitenangabe.',
            'pageCount': len(pages),
            'format': meta.get('format')
        }
    }

result = {
    'meta': {
        'kind': 'programme-zusammenfassung',
        'status': 'Statischer Auszug (ohne KI)',
        'generatedAt': '2026-12-19',
        'sourceDir': 'data/programme',
        'topicCount': len(TOPICS),
        'partyCount': len(META['parties']),
        'note': 'Automatisch extrahiert (kein KI-Lauf zur Laufzeit). Aussagen sind Auszüge aus offiziellen Programmtexten mit Seitenangabe; Finanzierung wird als Betrag genannt oder als "nicht beziffert" markiert. Fehlende Themen: "Nicht behandelt".'
    },
    'topics': [{'id': tid, 'label': label} for tid,label,_ in TOPICS],
    'parties': [build_party(p) for p in META['parties']]
}

(ROOT/'data/programme-zusammenfassung.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('ok parties=', len(result['parties']))
for p in result['parties']:
    treated = sum(1 for t in p['topics'].values() if t['status'] != 'Nicht behandelt')
    print(p['id'], 'pages=', p['extraction']['pageCount'], 'topics=', treated)
