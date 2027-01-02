export const BRIEF_STATUS_LOCALE = {
  "KI-Entwurf (quellenbasiert)": {
    de: "KI-Entwurf (quellenbasiert)",
    en: "AI draft (source-based)",
    fr: "Brouillon IA (basé sur des sources)",
    tr: "Yapay zeka taslağı (kaynak tabanlı)",
    es: "Borrador de IA (basado en fuentes)",
    it: "Bozza IA (basata su fonti)",
    pl: "Roboczy szkic AI (oparte na źródłach)",
    pt: "Rascunho de IA (baseado em fontes)",
  },
  "Quellenbasiert (Auszug)": {
    de: "Quellenbasiert (Auszug)",
    en: "Source-based (excerpt)",
    fr: "Basé sur des sources (extrait)",
    tr: "Kaynak tabanlı (öz)",
    es: "Basado en fuentes (fragmento)",
    it: "Basato su fonti (estratto)",
    pl: "Oparte na źródłach (fragment)",
    pt: "Baseado em fontes (excerto)",
  },
  geprüft: {
    de: "geprüft",
    en: "reviewed",
    fr: "vérifié",
    tr: "inceleme",
    es: "revisado",
    it: "verificato",
    pl: "zweryfikowane",
    pt: "revisado",
  },
  checked: {
    de: "checked",
    en: "checked",
    fr: "vérifié",
    tr: "kontrol edilmiş",
    es: "verificado",
    it: "controllato",
    pl: "sprawdzone",
    pt: "verificado",
  },
};

export const BRIEF_TAG_LOCALE = {
  Automatisch: {
    de: "Automatisch",
    en: "Automatic",
    fr: "Automatique",
    tr: "Otomatik",
    es: "Automático",
    it: "Automatico",
    pl: "Automatycznie",
    pt: "Automático",
  },
  "KI-Entwurf": {
    de: "KI-Entwurf",
    en: "AI draft",
    fr: "Brouillon IA",
    tr: "Yapay zeka taslağı",
    es: "Borrador de IA",
    it: "Bozza IA",
    pl: "Szkic AI",
    pt: "Rascunho de IA",
  },
};

export const BRIEF_SOURCE_LABEL_LOCALE = {
  Bundesregierung: {
    de: "Bundesregierung",
    en: "Federal Government",
    fr: "Gouvernement fédéral",
    tr: "Federal Hükûmet",
    es: "Gobierno Federal",
    it: "Governo federale",
    pl: "Rząd Federalny",
    pt: "Governo Federal",
  },
  Bundestag: {
    de: "Bundestag",
    en: "Bundestag",
    fr: "Bundestag",
    tr: "Bundestag",
    es: "Bundestag",
    it: "Bundestag",
    pl: "Bundestag",
    pt: "Bundestag",
  },
};

export function tBriefStatus(status, lang) {
  const map = BRIEF_STATUS_LOCALE[status];
  return map ? (map[lang] || map.de) : status;
}

export function tBriefTag(tag, lang) {
  const map = BRIEF_TAG_LOCALE[tag];
  return map ? (map[lang] || map.de) : tag;
}

export function tBriefSourceLabel(label, lang) {
  const map = BRIEF_SOURCE_LABEL_LOCALE[label];
  return map ? (map[lang] || map.de) : label;
}
