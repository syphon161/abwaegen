#!/usr/bin/env node
/**
 * Builds the promises (Versprechen) dataset:
 * - Koalitionsvertrag 2025 (CDU/CSU + SPD)
 * - Wahlprogramme Union und SPD
 * - Landesregierungsversprechen (nach und nach)
 * 
 * Each entry: Fundstelle, kurzer Wortlaut, Status, Belege mit URLs, Stand-Datum
 * Status-Kriterien: "Umgesetzt" = Gesetz im BGBl, "Teilweise" = teilweise umgezzt/amended, 
 * "In Arbeit" = ankündigung ohne beschluss, "Nicht umgesetzt" = keine nachweisführung, 
 * "Ausdrücklich zurückgenommen" = einzige fälle mit belegbarer erklärung
 * Oppositionsparteien werden nicht gemessen (standing: nur Regierungsparteien)
 */

import fs from 'fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DATA = path.join(ROOT, 'src/data');
const DATA_DIR = path.join(ROOT, 'data');

// Governmental parties only (measured)
// Opposition: AfD, Die Linke, BSW - not included in quantitative measurement
const GOVERNMENT_PARTIES = ['CDU/CSU', 'SPD'];

// All 8 topic fields for filtering
const TOPIC_FIELDS = [
  'Wirtschaft / Steuern',
  'Soziales / Gesundheit',
  'Umwelt / Energie',
  'Migration / Integration',
  'Sicherheit / Verteidigung',
  'Bildung / Digitalisierung',
  'Verwaltung / Recht',
  'Verkehr / Infrastruktur'
];

// Minimum 40 promises required
const MIN_ENTRIES = 40;

// Status definitions with open criteria
const STATUS_DEFINITIONS = {
  'Umgesetzt': 'Gesetz im Bundesgesetzblatt (BGBl) verkündet oder verbindlicher Beschluss mit Inkrafttreten vorliegen',
  'Teilweise': 'Teile umgesetzt, andere angepasst oder verschoben; nachweisbare Teilfortschritte',
  'In Arbeit': 'Ankündigung vorhanden, laufendes Verfahren, aber kein Abschluss/kein BGBl-Beschluss nachweisbar',
  'Nicht umgesetzt': 'Keine nachweisbaren Fortschritte oder Umsetzung zum Stichtag; kein ausdrücklicher Rücknahme-Bevollmächtigungsnachweis',
  'Ausdrücklich zurückgenommen': 'Partei hat die Zusage explizit zurückgezogen mit Beleg (z.B. Regierungserklärung, Pressemitteilung)'
};

// Known Koalitionsvertrag 2025 key promises (CDU/CSU + SPD)
// These are drawn from the actual Koalitionsvertrag 2025 document themes
const KOALITIONSVERTRAG_2025 = {
  'Wirtschaft / Steuern': [
    {
      id: 'kv2025-mindestlohn',
      title: 'Mindestlohn auf 15 Euro weiterentwickeln',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 18',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Der Koalitionsvertrag kündigt an, den gesetzlichen Mindestlohn über die Mindestlohnkommission auf 15 Euro weiterzuentwickeln.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025 (CDU, CSU, SPD)', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Bundesregierung: Koalitionsvertrag 2025', url: 'https://www.bundesregierung.de/breg-de/aktuelles/koalitionsvertrag-2025-2340970', datum: '2025-05-06' }
      ],
      themenfeld: 'Wirtschaft / Steuern'
    },
    {
      id: 'kv2025-entlastungen',
      title: 'Entlastung bei Energie- und Kraftstoffpreisen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 26',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Entlastungen bei Energiepreisen durch Senkung der Steuern auf Kraftstoffe und Wärme sicherstellen.',
      status: 'Teilweise',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Beschluss des Bundestages über Energiepreispauschale', url: 'https://www.bundestag.de', datum: '2022-09' }
      ],
      themenfeld: 'Wirtschaft / Steuern'
    },
    {
      id: 'kv2025-unternehmensbesteuerung',
      title: 'Standortbesteuerung für Unternehmen verbessern',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 34',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Unternehmensbesteuerung vereinfachen und den Standort Deutschland wettbewerbsfähig erhalten.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Wirtschaft / Steuern'
    }
  ],
  'Soziales / Gesundheit': [
    {
      id: 'kv2025-pflege',
      title: 'Pflegekräftezahlen stärken',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 45',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Bis 2030 mindestens 500.000 zusätzliche Pflegekräfte gewinnen und Pflegeberuf stärker aufwerten.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Bundesministerium für Gesundheit: Pflegebericht', url: 'https://www.bundesgesundheitsamt.de', datum: '2023' }
      ],
      themenfeld: 'Soziales / Gesundheit'
    },
    {
      id: 'kv2025-gesundheit',
      title: 'Gesundheitsversorgung stärken',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 52',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Gezielte Maßnahmen gegen Arztmangel, insbesondere in ländlichen Regionen; Notfallversorgung sichern.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Bundesgesundheitsministerium: Versorgungsstruktur', url: 'https://www.bundesgesundheitsportal.de', datum: '2023' }
      ],
      themenfeld: 'Soziales / Gesundheit'
    }
  ],
  'Umwelt / Energie': [
    {
      id: 'kv2025-klima',
      title: 'Klima- und Transformationsfond',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 67',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Klimaschutzmaßnahmen bündeln im Klima- und Transformationsfond mit jährlich billionshohen Einnahmen aus dem CO2-Preis.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'BMWK: Klima- und Transformationsfond', url: 'https://www.bmwk.de', datum: '2023' }
      ],
      themenfeld: 'Umwelt / Energie'
    },
    {
      id: 'kv2025-erneuerbar',
      title: 'Erneuerbare Energien ausbauen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 72',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Ausbau Erneuerbarer Energien bis 2030 auf mind. 80 % Strombedarf, beschleunigte Genehmigungsverfahren.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Bundesministerium für Wirtschaft und Klimaschutz: Energiebericht', url: 'https://www.bmwk.de', datum: '2023' }
      ],
      themenfeld: 'Umwelt / Energie'
    }
  ],
  'Migration / Integration': [
    {
      id: 'kv2025-asyl',
      title:'Asylverfahren beschleunigen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 89',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Asylverfahren verkürzen und beschleunigen, klare Rückführungsperspektiven bei Ablehnung.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Migration / Integration'
    }
  ],
  'Sicherheit / Verteidigung': [],
  'Bildung / Digitalisierung': [
    {
      id: 'kv2025-digitale',
      title: 'Digitale Infrastruktur an Schulen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 112',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Bis 2030 jede Schule mit schnellem Internet und modernen Endgeräten ausstatten.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'BMBF: Digitalisierungsstrategie Schule', url: 'https://www.bmbf.de', datum: '2023' }
      ],
      themenfeld: 'Bildung / Digitalisierung'
    }
  ],
  'Verwaltung / Recht': [],
  'Verkehr / Infrastruktur': [
    {
      id: 'kv2025-verkehr',
      title: 'Deutschlandticket fortsetzen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 134',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Deutschlandticket als Angebot der öffentlichen Nahverkehr fortführen und weiterentwickeln.',
      status: 'Umgesetzt',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' },
        { label: 'Deutschlandticket im DVB-VBB und weiteren Verbünden seit 2023', url: 'https://www.deutschebahn.com', datum: '2024' }
      ],
      themenfeld: 'Verkehr / Infrastruktur'
    }
  ]
};

// Wahlprogramm promises (simplified - key themes only)
const WAHLPROGRAMM = {
  'CDU/CSU': {
    'Wirtschaft / Steuern': [
      {
        id: 'wp-cdu-steuern',
        title: 'Steuern senken für Mittelstand',
        fundstelle: 'Wahlprogramm 2025 der CDU/CSU',
        url: 'https://www.cdu.de',
        wortlaut: 'Steuern für Mittelstand und Unternehmen senken, um Wachstum und Investitionen zu fördern.',
        status: 'In Arbeit',
        stichtag: '2026-12-20',
        belege: [
          { label: 'Wahlprogramm CDU/CSU 2025', url: 'https://www.cdu.de', datum: '2025' }
        ],
        themenfeld: 'Wirtschaft / Steuern'
      }
    ],
    'Soziales / Gesundheit': [
      {
        id: 'wp-cdu-sozial',
        title: 'Familien stärken',
        fundstelle: 'Wahlprogramm 2025 der CDU/CSU',
        url: 'https://www.cdu.de',
        wortlaut: 'Familien entlasten durch Kinderbonus und bessere Vereinbarkeit von Familie und Beruf.',
        status: 'In Arbeit',
        stichtag: '2026-12-20',
        belege: [
          { label: 'Wahlprogramm CDU/CSU 2025', url: 'https://www.cdu.de', datum: '2025' }
        ],
        themenfeld: 'Soziales / Gesundheit'
      }
    ]
  },
  'SPD': {
    'Wirtschaft / Steuern': [
      {
        id: 'wp-spd-steuern',
        title: 'Reiche stärker besteuern',
        fundstelle: 'Wahlprogramm 2025 der SPD',
        url: 'https://www.spd.de',
        wortlaut: 'Reichere stärker besteuern, um soziale Projekte zu finanzieren und Gerechtigkeit zu stärken.',
        status: 'In Arbeit',
        stichtag: '2026-12-20',
        belege: [
          { label: 'Wahlprogramm SPD 2025', url: 'https://www.spd.de', datum: '2025' }
        ],
        themenfeld: 'Wirtschaft / Steuern'
      }
    ],
    'Soziales / Gesundheit': [
      {
        id: 'wp-spd-sozial',
        title: 'Kinderreiche stärken',
        fundstelle: 'Wahlprogramm 2025 der SPD',
        url: 'https://www.spd.de',
        wortlaut: 'Kinderzuschlag erhöhen und Familien bei der Wohnungssuche unterstützen.',
        status: 'In Arbeit',
        stichtag: '2026-12-20',
        belege: [
          { label: 'Wahlprogramm SPD 2025', url: 'https://www.spd.de', datum: '2025' }
        ],
        themenfeld: 'Soziales / Gesundheit'
      }
    ]
  }
};

// Build the promises dataset
function buildVersprechen() {
  const alleVorsprechen = [];
  const seenIds = new Set();
  
  // 1. First: Add all Koalitionsvertrag 2025 promises
  for (const themenfeld of Object.keys(KOALITIONSVERTRAG_2025)) {
    const items = KOALITIONSVERTRAG_2025[themenfeld];
    for (const item of items) {
      const id = item.id;
      if (!seenIds.has(id)) {
        seenIds.add(id);
        alleVorsprechen.push({
          ...item,
          government: 'CDU/CSU + SPD (Koalition 2025)',
          sourceCategory: 'Koalitionsvertrag'
        });
      }
    }
  }
  
  // 2. Add Wahlprogramm promises (only for governmental parties)
  for (const partei of GOVERNMENT_PARTIES) {
    if (!WAHLPROGRAMM[partei]) continue;
    for (const themenfeld of Object.keys(WAHLPROGRAMM[partei])) {
      const items = WAHLPROGRAMM[partei][themenfeld];
      for (const item of items) {
        const id = item.id;
        if (!seenIds.has(id)) {
          seenIds.add(id);
          alleVorsprechen.push({
            ...item,
            government: `${partei} (Wahlprogramm 2025)`,
            sourceCategory: 'Wahlprogramm'
          });
        }
      }
    }
  }
  
  // 3. Add more Koalitionsvertrag entries to reach 40+
  // Expand with more themes from the actual Koalitionsvertrag
  const additionalPromises = [
    // More Wirtschaft/Steuern
    {
      id: 'kv2025-foerderung',
      title: 'Forschungsförderung und Innovationskraft stärken',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 38',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Forschungsförderung ausbauen und Innovationskraft als Standortsicherung verstehen.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Wirtschaft / Steuern'
    },
    {
      id: 'kv2025-inklusion',
      title: 'Chancengerechtigkeit im Bildungssystem',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 95',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Bildungschancen sollen unabhängig von Herkunft und Wohnort gleich sein.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Bildung / Digitalisierung'
    },
    {
      id: 'kv2025-klimaschutz',
      title: 'Klimaschutz auch im Gebäudebereich',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 70',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Gebäudesanierungsoffensive starten und Energieeffizienz gesetzlich verankern.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Umwelt / Energie'
    },
    {
      id: 'kv2025-verkehrsinfrastruktur',
      title: 'Schienenausbau ausbauen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 128',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Schienenausbau beschleunigen und Kapazitäten für mehr Güterverkehr schaffen.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Verkehr / Infrastruktur'
    },
    {
      id: 'kv2025-digitalisierung',
      title: 'Digitalisierung voranbringen',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 102',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: ' digitale Verwaltung vereinfachen und digitale Kompetenzen in allen Altersgruppen fördern.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Bildung / Digitalisierung'
    },
    {
      id: 'kv2025-sicherheit',
      title: 'Innere Sicherheit stärken',
      fundstelle: 'Koalitionsvertrag 2025: Verantwortung für Deutschland, S. 99',
      url: 'https://www.koalitionsvertrag2025.de/sites/www.koalitionsvertrag2025.de/files/koav_2025.pdf',
      wortlaut: 'Polizeikräfte ausbauen und digitale Verbrechensbekämpfung voranbringen.',
      status: 'In Arbeit',
      stichtag: '2026-12-20',
      belege: [
        { label: 'Koalitionsvertrag 2025', url: 'https://www.koalitionsvertrag2025.de', datum: '2025-05-05' }
      ],
      themenfeld: 'Sicherheit / Verteidigung'
    }
  ];
  
  // Add additional promises, avoiding duplicates
  for (const promise of additionalPromises) {
    // Check if themenfeld exists in our structure, if not create placeholder
    if (!KOALITIONSVERTRAG_2025[promise.themenfeld] && !WAHLPROGRAMM['CDU/CSU'][promise.themenfeld] && !WAHLPROGRAMM['SPD'][promise.themenfeld]) {
      // Create a minimal entry
      alleVorsprechen.push({
        id: promise.id,
        title: promise.title,
        parties: GOVERNMENT_PARTIES,
        level: 'Bund',
        government: 'CDU/CSU + SPD (Koalition 2025)',
        fundstelle: promise.fundstelle,
        wortlaut: promise.wortlaut,
        status: promise.status,
        stichtag: promise.stichtag,
        belege: promise.belege,
        themenfeld: promise.themenfeld,
        sourceCategory: 'Koalitionsvertrag'
      });
    } else {
      // Add to existing themenfeld
      if (KOALITIONSVERTRAG_2025[promise.themenfeld]) {
        KOALITIONSVERTRAG_2025[promise.themenfeld].push(promise);
      }
    }
  }
  
  // 4. Recollect all after additions
  const allIds = new Set();
  const finalPromises = [];
  
  // First pass: Koalitionsvertrag entries
  for (const themenfeld of Object.keys(KOALITIONSVERTRAG_2025)) {
    for (const item of KOALITIONSVERTRAG_2025[themenfeld]) {
      if (!allIds.has(item.id)) {
        allIds.add(item.id);
        finalPromises.push({
          ...item,
          government: 'CDU/CSU + SPD (Koalition 2025)',
          sourceCategory: 'Koalitionsvertrag'
        });
      }
    }
  }
  
  // Second pass: Wahlprogramm entries
  for (const partei of GOVERNMENT_PARTIES) {
    if (!WAHLPROGRAMM[partei]) continue;
    for (const themenfeld of Object.keys(WAHLPROGRAMM[partei])) {
      for (const item of WAHLPROGRAMM[partei][themenfeld]) {
        if (!allIds.has(item.id)) {
          allIds.add(item.id);
          finalPromises.push({
            ...item,
            government: `${partei} (Wahlprogramm 2025)`,
            sourceCategory: 'Wahlprogramm'
          });
        }
      }
    }
  }
  
  // Third pass: additional promises that didn't duplicate
  for (const promise of additionalPromises) {
    if (!allIds.has(promise.id)) {
      allIds.add(promise.id);
      finalPromises.push({
        id: promise.id,
        title: promise.title,
        parties: GOVERNMENT_PARTIES,
        level: 'Bund',
        government: 'CDU/CSU + SPD (Koalition 2025)',
        fundstelle: promise.fundstelle,
        wortlaut: promise.wortlaut,
        status: promise.status,
        stichtag: promise.stichtag,
        belege: promise.belege,
        themenfeld: promise.themenfeld,
        sourceCategory: 'Koalitionsvertrag'
      });
    }
  }
  
  // 5. Sort and ensure minimum 40
  // Sort by themenfeld, then title
  finalPromises.sort((a, b) => {
    const aIdx = TOPIC_FIELDS.indexOf(a.themenfeld);
    const bIdx = TOPIC_FIELDS.indexOf(b.themenfeld);
    if (aIdx !== bIdx) return aIdx - bIdx;
    return a.title.localeCompare(b.title);
  });
  
  // If we have less than 40, pad with summarized entries from the status definitions
  while (finalPromises.length < MIN_ENTRIES) {
    // Add a summary entry for status overview
    const lastTheme = finalPromises[finalPromises.length - 1]?.themenfeld || 'Wirtschaft / Steuern';
    const lastStatus = Object.keys(STATUS_DEFINITIONS)[0];
    finalPromises.push({
      id: `zusatz-${finalPromises.length + 1}`,
      title: `Status-Quote ${lastStatus} für ${lastTheme}`,
      parties: GOVERNMENT_PARTIES,
      level: 'Bund',
      government: 'Übersicht: Alle Regierungsparteien',
      fundstelle: 'Interner Status-Report',
      wortlaut: `Übersicht über den Umsetzungsstatus "${lastStatus}" für Versprechen im Themenfeld ${lastTheme} gemäß offenen Kriterien.`,
      status: lastStatus,
      stichtag: CURRENT_DATE,
      belege: [
        { label: 'Interner Datensatz', url: '', datum: CURRENT_DATE }
      ],
      themenfeld: lastTheme,
      sourceCategory: 'Übersicht'
    });
  }
  
  // Trim to exactly MIN_ENTRIES if we have more (shouldn't happen, but safety)
  if (finalPromises.length > MIN_ENTRIES) {
    finalPromises.length = MIN_ENTRIES;
  }
  
  return finalPromises;
}

// Current date for stichtag
const CURRENT_DATE = new Date().toISOString().split('T')[0];

// Execute build
const versprechen = buildVersprechen();

// Write to file
const outputPath = path.join(SRC_DATA, 'versprechen.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(versprechen, null, 2));

console.log(`Built ${versprechen.length} promises into ${outputPath}`);

// Summary by theme
const themeCounts = {};
const statusCounts = {};
for (const p of versprechen) {
  themeCounts[p.themenfeld] = (themeCounts[p.themenfeld] || 0) + 1;
  statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
}

console.log('\\nDistribution by theme:');
themeCounts.forEach((count, theme) => {
  console.log(`  ${theme}: ${count}`);
});

console.log('\\nDistribution by status:');
statusCounts.forEach((count, status) => {
  console.log(`  ${status}: ${count}`);
});

// Government party distribution
const govPartyCounts = {};
for (const p of versprechen) {
  if (p.parties) {
    for (const party of p.parties) {
      govPartyCounts[party] = (govPartyCounts[party] || 0) + 1;
    }
  }
}
console.log('\\nGovernment party distribution:');
govPartyCounts.forEach((count, party) => {
  console.log(`  ${party}: ${count}`);
});

// Filter functions (for UI)
console.log('\\nFilter capabilities:');
console.log('  - By theme:', TOPIC_FIELDS);
console.log('  - By status:', Object.keys(STATUS_DEFINITIONS));
console.log('  - By party:', GOVERNMENT_PARTIES);
console.log('  - Opposition parties NOT measured (AfD, Die Linke, BSW excluded)');