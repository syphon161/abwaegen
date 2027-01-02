import sys

file = 'src/lib/brief-core.mjs'

with open(file, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find and fix inline exports that are also in the export block
fixed = 0
for i, line in enumerate(lines):
    if 'export function hasCopiedSpan(' in line:
        lines[i] = lines[i].replace('export function hasCopiedSpan(', 'function hasCopiedSpan(')
        fixed += 1
    elif 'export function hasExcessiveCopiedSpan(' in line:
        lines[i] = lines[i].replace('export function hasExcessiveCopiedSpan(', 'function hasExcessiveCopiedSpan(')
        fixed += 1
    elif 'export const POLITICAL_INSTITUTIONS =' in line:
        lines[i] = lines[i].replace('export const POLITICAL_INSTITUTIONS =', 'const POLITICAL_INSTITUTIONS =')
        fixed += 1
    elif 'export function isLiveblogEntry(' in line:
        lines[i] = lines[i].replace('export function isLiveblogEntry(', 'function isLiveblogEntry(')
        fixed += 1
    elif 'export function buildSummaryRepairPrompt(' in line:
        lines[i] = lines[i].replace('export function buildSummaryRepairPrompt(', 'function buildSummaryRepairPrompt(')
        fixed += 1

if fixed < 5:
    print('WARNING: Only fixed', fixed, 'inline exports')
else:
    print('Fixed all', fixed, 'inline exports')

with open(file, 'w', encoding='utf-8') as f:
    f.writelines(lines)
