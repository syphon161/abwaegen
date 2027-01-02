import sys

file = 'src/lib/brief-core.mjs'

with open(file, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Fix remaining inline exports that are also in the export block
fixed = 0
for i, line in enumerate(lines):
    if 'export function isLiveblogEntry(' in line:
        lines[i] = lines[i].replace('export function isLiveblogEntry(', 'function isLiveblogEntry(')
        fixed += 1
    elif 'export function buildSummaryRepairPrompt(' in line:
        lines[i] = lines[i].replace('export function buildSummaryRepairPrompt(', 'function buildSummaryRepairPrompt(')
        fixed += 1

if fixed < 2:
    print('WARNING: Only fixed', fixed, 'of 2 inline exports')
else:
    print('Fixed all 2 inline exports')

with open(file, 'w', encoding='utf-8') as f:
    f.writelines(lines)
