#!/usr/bin/env python3
with open('C:\\Users\\Syphon\\Documents\\Codex\\2026-12-18\\new-chat\\politix\\src\\pages\\index.astro', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find the section to replace
start = None
end = None
for i, line in enumerate(lines):
    if '// --- Daily Brief: die drei wichtigsten Meldungen des letzten Tage ---' in line:
        start = i
    if start is not None and i > start and '// --- Mini-Vorschau Wahlen' in line:
        end = i
        break

if start is not None and end is not None:
    new_section = [
        '// --- Daily Brief: die wichtigsten Meldungen des letzten Tage ---\\n',
        'const briefDays = (briefIndex.days || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));\\n',
        'const latestDay = briefDays[0] || null\\n',
        'const readDay = (date) => {\\n',
        '  try { return JSON.parse(fs.readFileSync(path.resolve(`data/brief/${date}.json`), "utf8")); } catch { return null; }\\n',
        '};\\n',
        'const latestDayData = latestDay ? readDay(latestDay.date) : null\\n',
        '// Alle Einträge des Tages für die gleiche Auswahl wie im Brief verwenden:\\n',
        'const allItems = Array.isArray(latestDayData?.items) ? latestDayData.items : []\\n',
        'const selected = selectBriefEntries(allItems)\\n',
        'const topItems = selected.slice(0, 3).map((it) => ({\\n',
        '  id: it.id,\\n',
        '  title: it.title,\\n',
        '  category: catLabel(it.category || latestDayData?.items?.find((x) => x.id === it.id)?.category),\\n',
        '  source: it.sources?.[0]?.label || it.source?.label || hostOf(it.sources?.[0]?.url || it.source?.url || it.url),\\n',
        '}))\\n',
    ]
    new_lines = lines[:start] + new_section + lines[end:]
    with open('C:\\Users\\Syphon\\Documents\\Codex\\2026-12-18\\new-chat\\politix\\src\\pages\\index.astro', 'w', encoding='utf-8') as f:
        f.writelines(new_lines)
    print('Replacement done, replaced', end - start, 'lines')
else:
    print(f'start={start}, end={end}')
    # Debug: show what we found
    for i in range(max(0, start-2) if start else -1, min(len(lines), end+2 if end else -1), 1 if start else 1):
        if start is not None and i < len(lines):
            print(f'{i+1}: {lines[i][:60]}')
