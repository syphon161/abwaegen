#!/usr/bin/env python3
import re

with open('C:\\Users\\Syphon\\Documents\\Codex\\2026-12-18\\new-chat\\politix\\src\\pages\\index.astro', 'r', encoding='utf-8') as f:
    content = f.read()

old = """// --- Daily Brief: die drei wichtigsten Meldungen des letzten Tage ---
const briefDays = (briefIndex.days || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
const latestDay = briefDays[0] || null;
const readDay = (date) => {
  try { return JSON.parse(fs.readFileSync(path.resolve(`data/brief/${date}.json`), "utf8")); } catch { return null; }
};
const latestDayData = latestDay ? readDay(latestDay.date) : null;
// Fallbackkette: vollständige Tageseinträge, dann die Top-Liste der
// Tageszusammenfassung, dann das einzelne Top-Objekt aus Tagesdatei/Index.
// Der Index trägt keine Zusammenfassungen mehr; diese liegen in der Tagesdatei.
const fallbackTops = []
  .concat(Array.isArray(latestDayData?.summary?.top) ? latestDayData.summary.top : [])
  .concat(latestDayData?.top ? [latestDayData.top] : [])
  .concat(latestDay?.top ? [latestDay.top] : []);
const topItems = (latestDayData?.items?.length
  ? topEntries(latestDayData.items, 3)
  : fallbackTops.slice(0, 3)
).map((it) => ({
  id: it.id,
  title: it.title,
  category: catLabel(it.category || latestDayData?.items?.find((x) => x.id === it.id)?.category),
  source: it.sources?.[0]?.label || it.source?.label || hostOf(it.sources?.[0]?.url || it.source?.url || it.url),
})).slice(0, 3);"""

new = """// --- Daily Brief: die wichtigsten Meldungen des letzten Tage ---
const briefDays = (briefIndex.days || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
const latestDay = briefDays[0] || null;
const readDay = (date) => {
  try { return JSON.parse(fs.readFileSync(path.resolve(`data/brief/${date}.json`), "utf8")); } catch { return null; }
};
const latestDayData = latestDay ? readDay(latestDay.date) : null;
// Alle Einträge des Tages für die gleiche Auswahl wie im Brief verwenden:
const allItems = Array.isArray(latestDayData?.items) ? latestDayData.items : [];
const selected = selectBriefEntries(allItems);
const topItems = selected.slice(0, 3).map((it) => ({
  id: it.id,
  title: it.title,
  category: catLabel(it.category || latestDayData?.items?.find((x) => x.id === it.id)?.category),
  source: it.sources?.[0]?.label || it.source?.label || hostOf(it.sources?.[0]?.url || it.source?.url || it.url),
}));"""

if old in content:
    content = content.replace(old, new)
    with open('C:\\Users\\Syphon\\Documents\\Codex\\2026-12-18\\new-chat\\politix\\src\\pages\\index.astro', 'w', encoding='utf-8') as f:
        f.write(content)
    print('Replace successful')
else:
    print('Old string not found')
    # Show what the start of the file looks like
    lines = content.split('\n')
    for i, line in enumerate(lines[:30], 1):
        print(f'{i}: {line[:80]}')
