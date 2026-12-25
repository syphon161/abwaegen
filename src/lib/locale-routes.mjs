/**
 * Shared locale route metadata for the Astro layout, settings panel and the
 * locale parity script.
 *
 * German pages are the source of truth. A locale target only points to the
 * same page when a translation is available; otherwise it falls back to that
 * locale's homepage. Translations count as outdated until they are explicitly
 * listed in CURRENT_TRANSLATIONS after being aligned with the German source.
 */

export const LOCALES = ["en", "fr", "tr", "es", "it", "pl", "pt"];
export const ALL_LOCALES = ["de", ...LOCALES];

export const LOCALE_LABELS = {
  de: "Deutsch",
  en: "English",
  fr: "Français",
  tr: "Türkçe",
  es: "Español",
  it: "Italiano",
  pl: "Polski",
  pt: "Português",
};

export const LOCALE_HOMES = {
  de: "/",
  en: "/en/",
  fr: "/fr/",
  tr: "/tr/",
  es: "/es/",
  it: "/it/",
  pl: "/pl/",
  pt: "/pt/",
};

// German page file -> translation filename relative to src/pages/<locale>/.
// All current locale directories contain the same translated page set.
const TRANSLATED_PAGE_FILES = [
  ["index.astro", "index.astro"],
  ["brief.astro", "brief.astro"],
  ["wahlen.astro", "elections.astro"],
  ["parteien.astro", "parties.astro"],
  ["argumente/index.astro", "arguments.astro"],
  ["wahlkompass/index.astro", "compass.astro"],
  ["barrierefreiheit.astro", "accessibility.astro"],
  ["datenschutz.astro", "privacy.astro"],
  ["impressum.astro", "imprint.astro"],
  ["einstellungen.astro", "settings.astro"],
  ["ki-transparenz.astro", "ai-transparency.astro"],
  ["korrekturen.astro", "corrections.astro"],
  ["methodik.astro", "method.astro"],
  ["neutralitaet.astro", "neutrality.astro"],
  ["quellen.astro", "sources.astro"],
  ["quellen-profile.astro", "source-profiles.astro"],
  ["quellen-blacklist.astro", "source-blacklist.astro"],
  ["seitenuebersicht.astro", "site-overview.astro"],
  ["glossar.astro", "glossary.astro"],
  ["regeln.astro", "rules.astro"],
  ["charta.astro", "charter.astro"],
  ["politik-check.astro", "politik-check.astro"],
];

// German-only pages. They are listed explicitly by the parity check instead of
// being ignored, and their language switcher links fall back to locale homes.
const UNTRANSLATED_PAGE_FILES = [
  "aussagen.astro",
  "swiper.astro",
  "vergleich.astro",
  "versprechen.astro",
  "parteien/[id].astro",
];

// Shared error pages that do not need per-locale copies.
const LOCALE_INDEPENDENT_PAGE_FILES = ["404.astro"];

function translationsByFile(file) {
  return Object.fromEntries(LOCALES.map((locale) => [locale, `${locale}/${file}`]));
}

export const PAGE_TRANSLATIONS = [
  ...TRANSLATED_PAGE_FILES.map(([de, file]) => ({
    de,
    translations: translationsByFile(file),
  })),
  ...UNTRANSLATED_PAGE_FILES.map((de) => ({ de, translations: {} })),
  ...LOCALE_INDEPENDENT_PAGE_FILES.map((de) => ({
    de,
    translations: {},
    localeIndependent: true,
  })),
];

// Translation files that are fully aligned with the current German source.
// Keep this empty until a locale page is actually updated; every other
// existing translation gets the visible German staleness notice.
export const CURRENT_TRANSLATIONS = new Set([]);

export function normalizeLocalePath(pathname = "/") {
  let p = String(pathname || "/").split(/[?#]/)[0];
  if (!p.startsWith("/")) p = "/" + p;
  if (p.endsWith("/index.html")) p = p.slice(0, -"index.html".length);
  if (p.endsWith(".html")) p = p.slice(0, -".html".length);
  if (!p.endsWith("/")) p += "/";
  return p;
}

export function germanPathForFile(file) {
  const rel = String(file).replace(/\.(astro|md)$/, "");
  if (rel === "index") return "/";
  if (rel.endsWith("/index")) return `/${rel.slice(0, -"/index".length)}/`;
  return `/${rel}/`;
}

export function localePathForFile(locale, file) {
  const rel = String(file)
    .replace(new RegExp(`^${locale}/`), "")
    .replace(/\.(astro|md)$/, "");
  if (rel === "index") return `/${locale}/`;
  if (rel.endsWith("/index")) return `/${locale}/${rel.slice(0, -"/index".length)}/`;
  return `/${locale}/${rel}/`;
}

const PAGE_BY_DE_FILE = new Map(PAGE_TRANSLATIONS.map((page) => [page.de, page]));
const ROUTE_BY_DE_PATH = new Map();
const ROUTE_KEY_BY_PATH = new Map();

for (const page of PAGE_TRANSLATIONS) {
  const dePath = germanPathForFile(page.de);
  if (page.localeIndependent || /\[[^\]]+\]/.test(dePath)) continue;
  const route = { de: dePath };
  for (const [locale, file] of Object.entries(page.translations)) {
    const target = localePathForFile(locale, file);
    route[locale] = target;
    ROUTE_KEY_BY_PATH.set(target, dePath);
  }
  ROUTE_BY_DE_PATH.set(dePath, { page, route });
  ROUTE_KEY_BY_PATH.set(dePath, dePath);
}

export function translationFileFor(locale, deFile) {
  return PAGE_BY_DE_FILE.get(deFile)?.translations?.[locale] || null;
}

function inferLocale(pathname) {
  return LOCALES.find((locale) => pathname === `/${locale}/` || pathname.startsWith(`/${locale}/`)) || "de";
}

/**
 * Returns the best target URL for every language for the current path.
 * Existing same-page translations are used when available; untranslated
 * pages link to each locale homepage (while the active language stays on the
 * current page when it exists).
 */
export function getLocaleTargets(pathname = "/") {
  const current = normalizeLocalePath(pathname);
  const key = ROUTE_KEY_BY_PATH.get(current) || null;
  const entry = key ? ROUTE_BY_DE_PATH.get(key) : null;
  const currentLocale = inferLocale(current);
  const targets = {};

  for (const locale of ALL_LOCALES) {
    if (entry?.route?.[locale]) targets[locale] = entry.route[locale];
    else if (locale === currentLocale) targets[locale] = current;
    else targets[locale] = LOCALE_HOMES[locale];
  }

  // The 404 page is locale-independent and served as /404.html (not /404/).
  if (!entry && current === "/404/") {
    targets.de = "/404.html";
    for (const locale of LOCALES) targets[locale] = LOCALE_HOMES[locale];
  }

  return { current, key, targets, known: Boolean(entry), currentLocale };
}

/**
 * Describes whether the current page has a translation in the requested
 * language and whether that translation is still outdated.
 */
export function getPageTranslationState(pathname, locale) {
  const current = normalizeLocalePath(pathname);
  const key = ROUTE_KEY_BY_PATH.get(current) || null;
  const entry = key ? ROUTE_BY_DE_PATH.get(key) : null;
  if (!entry) {
    return { key: null, deFile: null, translationFile: null, translated: false, stale: false, current: false };
  }

  const requestedLocale = locale || inferLocale(current);
  if (requestedLocale === "de") {
    return { key, deFile: entry.page.de, translationFile: null, translated: true, stale: false, current: true };
  }

  const translationFile = entry.page.translations?.[requestedLocale] || null;
  const translated = Boolean(translationFile);
  const currentTranslation = translated && CURRENT_TRANSLATIONS.has(translationFile);
  return {
    key,
    deFile: entry.page.de,
    translationFile,
    translated,
    stale: translated && !currentTranslation,
    current: currentTranslation,
  };
}
