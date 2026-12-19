import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const PAGES = path.join(ROOT, 'src/pages');
const LOCALES = ['en', 'fr', 'tr', 'es', 'it', 'pl'];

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

function rel(p) { return path.relative(PAGES, p).replace(/\\/g, '/'); }

async function main() {
  const all = (await walk(PAGES)).filter((f) => f.endsWith('.astro') || f.endsWith('.md'));
  const de = all.filter((f) => !LOCALES.some((l) => rel(f).startsWith(l + '/')));
  const errors = [];
  const warnings = [];

  // Page parity check (DE is source)
  const ignore = new Set(['404.astro', 'aenderungen.astro', 'aussagen.astro', 'swiper.astro', 'versprechen.astro', 'vergleich.astro', 'parteien/[id].astro']); // 404 shared; DE-first features (localization pending)
  for (const file of de) {
    const r = rel(file);
    if (ignore.has(r)) continue;
    for (const lang of LOCALES) {
      const mapped = mapDeToLocale(r, lang);
      const target = path.join(PAGES, mapped);
      try { await fs.access(target); } catch { errors.push(`Missing ${lang} page for ${r} (expected ${mapped})`); }
    }
  }

  // Locale data key parity
  const glossary = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/glossary.json'), 'utf8'));
  for (const g of glossary) {
    for (const lang of ['de', ...LOCALES]) {
      if (!g.term?.[lang]) errors.push(`glossary ${g.id}: missing term.${lang}`);
      if (!g.def?.[lang]) errors.push(`glossary ${g.id}: missing def.${lang}`);
    }
  }
  const topics = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/topics.json'), 'utf8'));
  for (const t of topics) {
    for (const lang of ['de', ...LOCALES]) {
      if (!t.label?.[lang]) errors.push(`topics ${t.id}: missing label.${lang}`);
      if (!t.simple?.[lang]) errors.push(`topics ${t.id}: missing simple.${lang}`);
    }
  }

  console.log(`[check-locale-parity] errors: ${errors.length}, warnings: ${warnings.length}`);
  for (const w of warnings) console.log('  WARN:', w);
  for (const e of errors) console.log('  ERROR:', e);
  if (errors.length > 0) process.exit(1);
  console.log('[check-locale-parity] OK');
}

function mapDeToLocale(r, lang) {
  const map = {
    'index.astro': `${lang}/index.astro`,
    'brief.astro': `${lang}/brief.astro`,
    'wahlen.astro': `${lang}/elections.astro`,
    'parteien.astro': `${lang}/parties.astro`,
    'argumente.astro': `${lang}/arguments.astro`,
    'wahlkompass.astro': `${lang}/compass.astro`,
    'wahlkompass/index.astro': `${lang}/compass.astro`,
    'barrierefreiheit.astro': `${lang}/accessibility.astro`,
    'datenschutz.astro': `${lang}/privacy.astro`,
    'impressum.astro': `${lang}/imprint.astro`,
    'einstellungen.astro': `${lang}/settings.astro`,
    'ki-transparenz.astro': `${lang}/ai-transparency.astro`,
    'korrekturen.astro': `${lang}/corrections.astro`,
    'methodik.astro': `${lang}/method.astro`,
    'neutralitaet.astro': `${lang}/neutrality.astro`,
    'quellen.astro': `${lang}/sources.astro`,
    'quellen-profile.astro': `${lang}/source-profiles.astro`,
    'quellen-blacklist.astro': `${lang}/source-blacklist.astro`,
    'seitenuebersicht.astro': `${lang}/site-overview.astro`,
    'ueber-uns.astro': `${lang}/about.astro`,
    'glossar.astro': `${lang}/glossary.astro`,
    'regeln.astro': `${lang}/rules.astro`,
    'charta.astro': `${lang}/charter.astro`,
    'impressum.astro': `${lang}/imprint.astro`,
    'about.astro': `${lang}/about.astro`,
    'privacy.astro': `${lang}/privacy.astro`,
    'check.astro': `${lang}/check.astro`,
    'politik-check.astro': `${lang}/politik-check.astro`,
  };
  if (map[r]) return map[r];
  // fallback: same filename under locale
  return `${lang}/${r}`;
}

main().catch((e) => { console.error(e?.message || e); process.exit(1); });
