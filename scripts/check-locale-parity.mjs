import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ALL_LOCALES,
  CURRENT_TRANSLATIONS,
  LOCALES,
  PAGE_TRANSLATIONS,
  germanPathForFile,
  localePathForFile,
} from '../src/lib/locale-routes.mjs';

const ROOT = process.cwd();
const PAGES = path.join(ROOT, 'src/pages');
const strict = process.argv.includes('--strict');

async function walk(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out;
}

function rel(p) {
  return path.relative(PAGES, p).replace(/\\/g, '/');
}

async function main() {
  const all = (await walk(PAGES))
    .filter((f) => f.endsWith('.astro') || f.endsWith('.md'))
    .map(rel)
    .sort();
  const actual = new Set(all);
  const isLocaleFile = (r) => LOCALES.some((locale) => r.startsWith(locale + '/'));
  const deFiles = all.filter((r) => !isLocaleFile(r));
  const pageByDe = new Map(PAGE_TRANSLATIONS.map((page) => [page.de, page]));
  const declaredTranslationFiles = new Set();
  const errors = [];
  const warnings = [];
  const untranslated = [];
  const stale = [];

  // Page coverage: report every German page whose translations are missing or
  // outdated instead of silently ignoring it.
  for (const deFile of deFiles) {
    const page = pageByDe.get(deFile);
    if (page?.localeIndependent) continue;
    const translations = page?.translations || {};
    const missing = [];
    const dePath = germanPathForFile(deFile);

    for (const locale of LOCALES) {
      const declared = translations[locale] || null;
      if (!declared) {
        missing.push(locale);
        continue;
      }
      declaredTranslationFiles.add(declared);
      if (!actual.has(declared)) {
        errors.push(`Declared ${locale} translation missing: ${declared} (for ${deFile})`);
        missing.push(locale);
        continue;
      }
      if (!CURRENT_TRANSLATIONS.has(declared)) {
        stale.push({
          locale,
          file: declared,
          url: localePathForFile(locale, declared),
          deFile,
          deUrl: dePath,
        });
      }
    }

    if (missing.length > 0) {
      untranslated.push({ deFile, dePath, missing });
    }
  }

  // Any locale page that is not referenced by the German mapping is an
  // unexpected orphan and should be added to the shared route table.
  for (const r of all) {
    if (!isLocaleFile(r)) continue;
    if (!declaredTranslationFiles.has(r)) errors.push(`Unmapped locale page: ${r}`);
  }

  // Locale data key parity. Missing pt fields are collected as data gaps;
  // missing fields in the already established locale data remain errors.
  const dataGaps = new Map();
  const glossary = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/glossary.json'), 'utf8'));
  for (const g of glossary) {
    for (const lang of ALL_LOCALES) {
      const missing = [];
      if (!g.term?.[lang]) missing.push(`term.${lang}`);
      if (!g.def?.[lang]) missing.push(`def.${lang}`);
      if (missing.length === 0) continue;
      if (lang === 'pt') {
        dataGaps.set('glossary.json', (dataGaps.get('glossary.json') || 0) + missing.length);
      } else {
        for (const field of missing) errors.push(`glossary ${g.id}: missing ${field}`);
      }
    }
  }
  const topics = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/topics.json'), 'utf8'));
  for (const t of topics) {
    for (const lang of ALL_LOCALES) {
      const missing = [];
      if (!t.label?.[lang]) missing.push(`label.${lang}`);
      if (!t.simple?.[lang]) missing.push(`simple.${lang}`);
      if (missing.length === 0) continue;
      if (lang === 'pt') {
        dataGaps.set('topics.json', (dataGaps.get('topics.json') || 0) + missing.length);
      } else {
        for (const field of missing) errors.push(`topics ${t.id}: missing ${field}`);
      }
    }
  }

  console.log(`[check-locale-parity] errors: ${errors.length}, warnings: ${warnings.length}`);
  console.log(`[check-locale-parity] untranslated German pages: ${untranslated.length}`);
  for (const item of untranslated) {
    console.log(`  UNTRANSLATED ${item.deFile} (${item.dePath}): missing ${item.missing.join(', ')}`);
  }
  console.log(`[check-locale-parity] outdated translations: ${stale.length}`);
  for (const item of stale) {
    console.log(`  OUTDATED ${item.file} (${item.url}) <- ${item.deFile} (${item.deUrl})`);
  }
  if (dataGaps.size > 0) {
    const summary = [...dataGaps.entries()].map(([file, count]) => `${file} (${count} fields)`).join(', ');
    console.log(`[check-locale-parity] data gaps for pt: ${summary}`);
  }
  for (const w of warnings) console.log('  WARN:', w);
  for (const e of errors) console.log('  ERROR:', e);

  if (errors.length > 0) process.exit(1);
  if (strict && (untranslated.length > 0 || stale.length > 0 || dataGaps.size > 0)) {
    console.log('[check-locale-parity] strict mode: reported gaps are treated as errors');
    process.exit(1);
  }
  console.log('[check-locale-parity] OK');
}

main().catch((e) => { console.error(e?.message || e); process.exit(1); });
