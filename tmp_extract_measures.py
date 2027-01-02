import json, re, glob, os

THEMES = {
 'wirtschaft': ['wirtschaft','arbeit','arbeitsmarkt','steuer','unternehmen','mittelstand','industrie','haushalt','wachstum','lohn','beschäftigung','investition','tarif','lohnsteuer','unternehmenssteuer','subvention'],
 'migration': ['migration','asyl','flucht','einwanderung','integration','abschieb','grenze','aufenthalt','schutzsuchende','zuwanderung','geflüchtete','rückführung','einbürgerung'],
 'klima': ['klima','energie','erneuerbar','co2','emission','wärme','strom','energiewende','umwelt','klimaschutz','fossil','atom','kernkraft','gas','heizung'],
 'soziales': ['rente','sozial','bürgergeld','grundsicherung','armut','pflege','gesundheit','familie','mindestlohn','alterssicherung','kindergeld','kindergrundsicherung','wohngeld'],
 'sicherheit': ['innere sicherheit','polizei','kriminal','straftat','extremismus','gewalt','justiz','terror','nachrichtendienst','bundeswehr','verteidigung','sicherheit'],
 'wohnen': ['wohnen','miete','wohnungsbau','wohnraum','sozialwohnung','immobilien','heizung','bau','mietpreisbremse','grundsteuer','wohnung'],
 'europa': ['europa','europäische union','außenpolitik','nato','ukraine','russland','völkerrecht','international','eu '],
 'bildung_digitalisierung': ['bildung','schule','kita','universität','hochschule','ausbildung','digital','digitalisierung','forschung','internet','künstliche intelligenz','lehrer','schüler','student'],
}

ACTION_VERBS = ['wollen','fordern','müssen','sollen','setzen wir','einführen','abschaffen','erhöhen','senken','stärken','ausbauen','garantieren','gewährleisten','schaffen','fördern','beenden','stoppen','reduzieren','investieren','modernisieren','reformieren','vereinfachen','beschleunigen','entlasten','befreien','zahlen','machen','bereitstellen','ermöglichen','erleichtern','schaffen wir','setzen wir auf','führen wir ein']

PROBLEM_WORDS = ['sorgen','sorge','problem','krise','leiden','verzweifelt','überfordert','ängste','nöte','schwierig','belastet','teurer','steigende','gesunken','schwierigkeiten','herausforderungen','katastrophe','desaster']

def load_pages(party):
    t = open(f'data/programme/btw2025/txt/{party}.txt', encoding='utf-8').read()
    parts = re.split(r'(?=== PAGE \d+ ===)', t)
    pages = {}
    for part in parts:
        m = re.match(r'=== PAGE (\d+) ===\n?(.*)', part, re.S)
        if m:
            pages[int(m.group(1))] = m.group(2)
    return pages

def split_sentences(text):
    text = text.replace('\n', ' ')
    text = re.sub(r'([a-zäöüß])- ([a-zäöüß])', r'\1\2', text)
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ„“(0-9])', text)
    out = []
    for p in parts:
        p = re.sub(r'\s+', ' ', p).strip()
        if len(p) >= 25 and len(p) <= 240:
            out.append(p)
    return out

def is_problem(s):
    sl = s.lower()
    has_action = any(v in sl for v in ACTION_VERBS)
    has_problem = any(w in sl for w in PROBLEM_WORDS)
    return has_problem and not has_action

def extract(party, topic, keywords):
    pages = load_pages(party)
    quotes = []
    for pno in sorted(pages):
        text = pages[pno]
        for s in split_sentences(text):
            sl = s.lower()
            if not any(k in sl for k in keywords):
                continue
            if not re.match(r'^[A-ZÄÖÜ„“(0-9]', s):
                continue
            if not re.search(r'[.!?]$', s):
                continue
            if '…' in s:
                continue
            if is_problem(s):
                continue
            if any(q['text'] == s for q in quotes):
                continue
            quotes.append({'text': s, 'page': pno})
            if len(quotes) >= 3:
                break
        if len(quotes) >= 3:
            break
    return quotes

result = {}
parties = sorted([os.path.basename(f)[:-4] for f in glob.glob('data/programme/btw2025/txt/*.txt')])
for party in parties:
    result[party] = {}
    for topic, keywords in THEMES.items():
        qs = extract(party, topic, keywords)
        result[party][topic] = qs

open('tmp_measures_raw.json','w',encoding='utf-8').write(json.dumps(result, ensure_ascii=False, indent=2))
print('DONE parties:', len(parties))
for party in parties:
    print('===', party)
    for topic in THEMES:
        qs = result[party][topic]
        print(' ', topic, len(qs))
        for q in qs:
            print('     p', q['page'], ':', q['text'][:150])
