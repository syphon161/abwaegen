#!/usr/bin/env node
/** 
 * Fetches the DAWUM (Deutscher Allensungs- und WahlenMonitor) survey data 
 * from the public API (https://api.dawum.de/) and saves it as static JSON.
 * 
 * This script is run at build time (npm run build) and does NOT make runtime requests.
 * It fetches all surveys from the DAWUM database and saves them as static JSON.
 * 
 * Output: src/data/dawum-surveys.json (authoritative) and data/dawum-surveys.json (synced)
 */

import fs from 'fs';
import path from 'node:path';

// API endpoints
const API_BASE = 'https://api.dawum.de';
const API_SURVEYS = `${API_BASE}/`;  // Main endpoint returns full database
const API_NEWEST = `${API_BASE}/newest_surveys.json`;  // Compact version

// Known party mapping (same order as used everywhere in the project)
// DAWUM party IDs: 0=CDU/CSU, 1=SPD, 2=Grüne, 3=AfD, 4=FDP, 5=Linke, 6=Sonstige, 7=BSW
const DAWUM_PARTY_MAP = {
  '0': 'CDU/CSU',
  '1': 'SPD',
  '2': 'BÜNDNIS90/DIE GRÜNEN',
  '3': 'AfD',
  '4': 'FDP',
  '5': 'DIE LINKE',
  '6': 'Sonstige',
  '7': 'BSW'
};

// Party order for consistent display
const PARTY_ORDER = [
  'CDU/CSU', 'SPD', 'BÜNDNIS90/DIE GRÜNEN', 'AfD', 'FDP', 'DIE LINKE', 'Sonstige', 'BSW'
];

// Initialize data structures
let allSurveys = [];
let licenseInfo = {};
let parliamentData = {};
let instituteData = {};
let taskerData = {};
let methodsData = {};
let partyData = {};

// Fetch the main API data
async function fetchDawumData() {
  console.log('Fetching DAWUM database...');
  
  try {
    // Use global fetch (available in Node.js 24+)
    const response = await fetch(API_SURVEYS);
    if (response.status !== 200) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    const data = await response.json();
    
    // Extract key sections
    if (data.Database) licenseInfo = data.Database;
    if (data.Parliaments) parliamentData = data.Parliaments;
    if (data.Institutes) instituteData = data.Institutes;
    if (data.Taskers) taskerData = data.Taskers;
    if (data.Methods) methodsData = data.Methods;
    if (data.Parties) partyData = data.Parties;
    if (data.Surveys) allSurveys = Object.values(data.Surveys);  // Convert object to array
    
    console.log(`Fetched ${allSurveys.length} surveys from DAWUM API`);
    return data;
  } catch (error) {
    console.error('Error fetching DAWUM data:', error.message);
    // Try the newest surveys endpoint as fallback
    try {
      const response = await fetch(API_NEWEST);
      if (response.status !== 200) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      const data = await response.json();
      allSurveys = data.Surveys ? Object.values(data.Surveys) : [];
      console.log(`Fetched ${allSurveys.length} newest surveys from fallback endpoint`);
      return data;
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError.message);
      throw fallbackError;
    }
  }
}

// Process surveys into display format
function processSurveys(rawData) {
  const surveys = [];
  
  // Get surveys as array (already done in fetchDawumData, but do it again for safety)
  const surveysData = allSurveys || [];
  
  for (const survey of surveysData) {
    // Skip if no essential data
    if (!survey.Date || !survey.Institute_ID) continue;
    
    // Get institute name
    const instituteId = String(survey.Institute_ID);
    const instituteName = instituteData[instituteId] ? instituteData[instituteId].Name : `Institute ${instituteId}`;
    
    // Get tasker (auftraggeber) name
    const taskerId = String(survey.Tasker_ID || 0);
    const taskerName = taskerData[taskerId] ? taskerData[taskerId].Name : 'Unbekannt';
    
    // Get parliament name
    const parliamentId = String(survey.Parliament_ID || 0);
    const parliamentName = parliamentData[parliamentId] 
      ? `${parliamentData[parliamentId].Shortcut}: ${parliamentData[parliamentId].Name}` 
      : 'Bundestag';
    
    // Get survey period
    const surveyPeriod = survey.Survey_Period || {};
    const periodStart = surveyPeriod.Date_Start || '';
    const periodEnd = surveyPeriod.Date_End || '';
    
    // Get results, mapped to our party order
    const results = survey.Results || {};
    const partyValues = {};
    
    // Initialize all parties with 0
    PARTY_ORDER.forEach(party => partyValues[party] = 0);
    
    // Fill in actual results from DAWUM
    for (const [partyId, value] of Object.entries(results)) {
      const mappedParty = DAWUM_PARTY_MAP[partyId];
      if (mappedParty && typeof value === 'number') {
        partyValues[mappedParty] = value;
      }
    }
    
    // Calculate total percentage
    const totalPct = Object.values(partyValues).reduce((sum, p) => sum + p, 0);
    
    // Determine survey date
    const pubDate = new Date(survey.Date);
    const surveyDate = isNaN(pubDate.getTime()) ? new Date() : pubDate;
    
    surveys.push({
      id: `dawum-${survey.ID || surveys.length}-${survey.Date || Date.now()}`,
      parliament: parliamentName,
      institute: instituteName,
      auftraggeber: taskerName,
      date: survey.Date,
      dateDisplay: formatDate(survey.Date),
      surveyPeriodStart: periodStart,
      surveyPeriodEnd: periodEnd,
      surveyedPersons: survey.Surveyed_Persons ? parseInt(survey.Surveyed_Persons, 10) : 0,
      partyValues: partyValues,  // Object with party -> percentage
      totalPercentage: totalPct,
      method: survey.Method_ID ? `Methode ${survey.Method_ID}` : 'Nicht angegeben',
      // For trend calculation
      rank: surveys.length + 1,
      // Neutral display notes
      note: 'Umfragen sind keine Prognosen'
    });
  }
  
  return surveys;
}

// Format date from ISO string
function formatDate(isoDate) {
  if (!isoDate) return '--';
  try {
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return isoDate;
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  } catch {
    return isoDate;
  }
}

// Format simple date
function formatDateSimple(date) {
  if (!date) return '--';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '--';
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  } catch {
    return '--';
  }
}

// Calculate 4-week average across all institutes
function calculateFourWeekAverage(surveys) {
  // Sort by date descending
  const sorted = [...surveys].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Take the last 4 weeks (most recent 4 surveys)
  const recent = sorted.slice(0, 4);
  
  // Calculate average for each party
  const partyTotals = {};
  PARTY_ORDER.forEach(party => partyTotals[party] = 0);
  let count = 0;
  
  for (const survey of recent) {
    for (const [party, pct] of Object.entries(survey.partyValues)) {
      if (partyTotals[party] !== undefined) {
        partyTotals[party] += pct;
      }
    }
    count++;
  }
  
  // Calculate averages
  const averages = {};
  PARTY_ORDER.forEach(party => {
    averages[party] = count > 0 ? (partyTotals[party] / count).toFixed(1) : '–';
  });
  
  return {
    averages,
    count,
    recentSurveys: recent.map(s => ({
      date: s.dateDisplay,
      institute: s.institute,
      parties: { ...partyTotals }
    }))
  };
}

// Calculate 12-month trend
function calculateTwelveMonthTrend(surveys) {
  const sorted = [...surveys].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Take surveys from last 12 months
  const cutoffDate = new Date();
  cutoffDate.setFullYear(cutoffDate.getFullYear() - 1);
  
  const recent12m = sorted.filter(s => {
    const d = new Date(s.date);
    return !isNaN(d.getTime()) && d >= cutoffDate;
  });
  
  if (recent12m.length < 2) return null;
  
  // Calculate trend per party
  const trends = {};
  PARTY_ORDER.forEach(party => {
    let values = [];
    
    for (const survey of recent12m) {
      const pct = survey.partyValues[party] || 0;
      if (pct > 0) {
        values.push(pct);
      }
    }
    
    if (values.length < 2) {
      trends[party] = { direction: 'stabil', points: values.length };
      return;
    }
    
    // Simple trend: compare first half vs second half
    const mid = Math.floor(values.length / 2);
    const firstHalfAvg = values.slice(0, mid).reduce((a, b) => a + b, 0) / Math.max(1, mid);
    const secondHalfAvg = values.slice(mid).reduce((a, b) => a + b, 0) / Math.max(1, values.length - mid);
    const change = secondHalfAvg - firstHalfAvg;
    
    let direction = 'stabil';
    if (change > 2) direction = 'steigend';
    if (change < -2) direction = 'fallend';
    
    trends[party] = { direction, change: change.toFixed(1), points: values.length };
  });
  
  return trends;
}

// Generate SVG line chart for 12-month trend
function generateSvgTrend(surveys, trends) {
  if (!surveys || surveys.length < 2) return '';
  
  const width = 400;
  const height = 200;
  const margin = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  
  // X scale - date range
  const allDates = surveys.map(s => new Date(s.date)).filter(d => !isNaN(d.getTime()));
  if (allDates.length === 0) return '';
  
  const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
  const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));
  
  // Y scale - percentage range
  const allPcts = surveys.flatMap(s => Object.values(s.partyValues).filter(p => typeof p === 'number'));
  const minPct = Math.min(0, ...allPcts) - 5;
  const maxPct = Math.max(100, ...allPcts) + 5;
  
  // Create scales
  const x = ((d) => {
    const t = d.getTime();
    return margin.left + (t - minDate.getTime()) / (maxDate.getTime() - minDate.getTime()) * chartWidth;
  });
  
  const y = ((p) => {
    return margin.top + chartHeight - ((p - minPct) / (maxPct - minPct)) * chartHeight;
  });
  
  // Generate path data for each party
  const paths = {};
  PARTY_ORDER.forEach(party => {
    const points = surveys
      .filter(s => hasParty(s, party))
      .map(s => {
        const pct = s.partyValues[party] || 0;
        return `${x(new Date(s.date))},${y(pct)}`;
      });
    
    if (points.length > 1) {
      paths[party] = points.join(' L ');
    }
  });
  
  // Build SVG
  let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-label="Wahlumfragen-Trend letzten 12 Monate">`;
  
  // Background rectangle
  svg += `<rect width="100%" height="100%" fill="#ffffff" />`;
  
  // Grid lines (simple)
  svg += `<g stroke="#e0e0e0" stroke-width="1">`;
  for (let i = 0; i <= 5; i++) {
    const yPos = margin.top + (i / 5) * chartHeight;
    svg += `<line x1="${margin.left}" y1="${yPos}" x2="${width - margin.right}" y2="${yPos}" />`;
  }
  svg += `</g>`;
  
  // X axis
  svg += `<g stroke="#333" stroke-width="1">`;
  const dateLabels = [];
  for (let i = 0; i <= 4; i++) {
    const date = new Date(minDate.getTime() + (i / 4) * (maxDate.getTime() - minDate.getTime()));
    dateLabels.push(formatDateSimple(date));
    const xPos = x(date);
    svg += `<line x1="${xPos}" y1="${margin.top}" x2="${xPos}" y2="${margin.top + chartHeight + 5}" />`;
    svg += `<text x="${xPos}" y="${margin.top + chartHeight + 20}" text-anchor="middle" font-size="10" fill="#666">${dateLabels[i]}</text>`;
  }
  svg += `</g>`;
  
  // Y axis
  svg += `<g stroke="#333" stroke-width="1">`;
  const ySteps = 5;
  for (let i = 0; i <= ySteps; i++) {
    const pct = minPct + (i / ySteps) * (maxPct - minPct);
    const yPos = margin.top + (i / ySteps) * chartHeight;
    svg += `<line x1="${margin.left - 5}" y1="${yPos}" x2="${margin.left}" y2="${yPos}" />`;
    svg += `<text x="${margin.left - 8}" y="${yPos + 3}" text-anchor="end" font-size="10" fill="#666">${pct.toFixed(0).replace('.', ',')} %</text>`;
  }
  svg += `</g>`;
  
  // Party lines
  const partyColors = {
    'CDU/CSU': '#1f2937',
    'SPD': '#c0392b',
    'BÜNDNIS90/DIE GRÜNEN': '#2f855a',
    'AfD': '#3b6ea5',
    'FDP': '#c9a227',
    'DIE LINKE': '#a23b72',
    'BSW': '#7a4a2f'
  };
  
  PARTY_ORDER.forEach(party => {
    if (!paths[party]) return;
    
    const color = partyColors[party] || '#666';
    const isTrendAvailable = trends && trends[party];
    
    svg += `<g>`;
    svg += `<path d="M ${paths[party]}" fill="none" stroke="${color}" stroke-width="2" />`;
    
    // Add trend annotation if available
    if (isTrendAvailable) {
      svg += `<circle cx="${margin.left + 50}" cy="${margin.top + 20}" r="3" fill="${color}" />`;
      svg += `<text x="${margin.left + 55}" y="${margin.top + 18}" font-size="10" fill="${color}">${isTrendAvailable.direction} (${isTrendAvailable.change} %)</text>`;
    }
    
    // Label
    svg += `<text x="${margin.left + 5}" y="${PARTY_ORDER.indexOf(party) * 20 + 20}" font-size="10" fill="${color}">${party}</text>`;
    svg += `</g>`;
  });
  
  // Legend
  svg += `<g font-size="10">`;
  PARTY_ORDER.forEach((party, i) => {
    const color = partyColors[party] || '#666';
    svg += `<circle cx="${width - 150}" cy="${20 + i * 20}" r="3" fill="${color}" />`;
    svg += `<text x="${width - 145}" y="${20 + i * 20 + 3}" fill="#333">${party}</text>`;
  });
  svg += `</g>`;
  
  // Note
  svg += `<g font-size="9" fill="#666">`;
  svg += `<text x="10" y="${height - 10}">Umfragen sind keine Prognosen. Alle Institute gleichgewichtig.</text>`;
  svg += `</g>`;
  
  svg += `</svg>`;
  
  return svg;
}

function hasParty(survey, party) {
  return survey.partyValues && survey.partyValues[party] !== undefined && survey.partyValues[party] !== null;
}

// Generate bar chart SVG for 4-week average
function generateSvgBarChart(averagesData) {
  if (!averagesData) return '';
  
  const width = 380;
  const height = 200;
  const margin = { top: 30, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  
  let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-label="Vierteljährlicher Durchschnitt der Sonntagsfrage">`;
  
  // Background
  svg += `<rect width="100%" height="100%" fill="#ffffff" />`;
  
  // Bars
  PARTY_ORDER.forEach((party, i) => {
    const pct = typeof averagesData.averages[party] === 'number' ? averagesData.averages[party] : 0;
    const barWidth = chartWidth / PARTY_ORDER.length - 10;
    const barHeight = (pct / 100) * (chartHeight - 20);
    const barX = margin.left + i * (chartWidth / PARTY_ORDER.length);
    const barY = margin.top + chartHeight - barHeight;
    
    const color = partyColors[party] || '#666';
    
    svg += `<rect x="${barX}" y="${barY}" width="${barWidth}" height="${barHeight}" fill="${color}" rx="3" ry="3" />`;
    svg += `<text x="${barX + barWidth / 2}" y="${margin.top - 5}" text-anchor="middle" font-size="9" fill="${color}">${pct}%</text>`;
  });
  
  // Title
  svg += `<text x="${width / 2}" y="${margin.top / 2}" text-anchor="middle" font-size="11" fill="#333">Vierteljährlicher Durchschnitt (letzte 4 Wochen)</text>`;
  
  // Note
  svg += `<text x="10" y="${height - 10}" font-size="9" fill="#666">Umfragen sind keine Prognosen. Alle Institute gleichberechtigt.</text>`;
  
  svg += `</svg>`;
  
  return svg;
}

const partyColors = {
  'CDU/CSU': '#1f2937',
  'SPD': '#c0392b',
  'BÜNDNIS90/DIE GRÜNEN': '#2f855a',
  'AfD': '#3b6ea5',
  'FDP': '#c9a227',
  'DIE LINKE': '#a23b72',
  'BSW': '#7a4a2f',
  'Sonstige': '#CFCBC4'
};

// Main execution
async function main() {
  // Fetch data
  const rawData = await fetchDawumData();
  
  // Process surveys
  const surveys = processSurveys(rawData);
  
  // Calculate averages
  const fourWeekAvg = calculateFourWeekAverage(surveys);
  
  // Calculate 12-month trend
  const trends = calculateTwelveMonthTrend(surveys);
  
  // Generate SVG charts
  const barSvg = generateSvgBarChart(fourWeekAvg);
  const trendSvg = generateSvgTrend(surveys, trends);
  
  // Write output files
  const outputPath = path.join('src/data', 'dawum-surveys.json');
  fs.mkdirSync('src/data', { recursive: true });
  
  const outputData = {
    meta: {
      source: 'DAWUM - Deutscher Allensungs- und WahlenMonitor',
      license: 'ODC Open Database License (ODC-ODbL)',
      retrieved: new Date().toISOString(),
      totalSurveys: surveys.length,
      institutions: Object.keys(instituteData).length,
      parliaments: Object.keys(parliamentData).length
    },
    surveys: surveys,
    fourWeekAverage: {
      averages: fourWeekAvg.averages,
      count: fourWeekAvg.count,
      recentSurveys: fourWeekAvg.recentSurveys
    },
    twelveMonthTrend: {
      available: trends ? Object.keys(trends).length > 0 : false,
      trends: trends || {},
      svg: trendSvg
    },
    barChart: {
      svg: barSvg,
      averages: fourWeekAvg.averages
    },
    // Summary statistics
    summary: {
      totalSurveys: surveys.length,
      dateRange: {
        earliest: surveys.length > 0 ? surveys[0].date : 'N/A',
        latest: surveys.length > 0 ? surveys[surveys.length - 1].date : 'N/A'
      },
      parliamentsCovered: Object.keys(parliamentData).length,
      institutesCovered: Object.keys(instituteData).length
    }
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(outputData, null, 2));
  console.log(`Saved ${outputPath} with ${surveys.length} surveys`);
  
  // Also sync to data directory
  const dataOutputPath = path.join('data', 'dawum-surveys.json');
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(dataOutputPath, JSON.stringify(outputData, null, 2));
  console.log(`Synced ${dataOutputPath}`);
  
  // Print summary
  console.log(`\nDAWUM Summary:`);
  console.log(`  Gesamtumfragen: ${surveys.length}`);
  console.log(`  Durchschnitt (4 Wochen):`);
  Object.entries(fourWeekAvg.averages).forEach(([party, pct]) => {
    console.log(`    ${party}: ${pct}%`);
  });
  console.log(`  Institute: ${Object.keys(instituteData).length}`);
  console.log(`  Parlamente: ${Object.keys(parliamentData).length}`);
  console.log(`  Lizenz: ODC-ODbL (https://opendatacommons.org/licenses/odbl/1-0/)`);
}

// Execute
main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});