import report from './data/neutrality-report.json';
const set=(key,value)=>document.querySelectorAll(`[data-metric="${key}"]`).forEach(el=>el.textContent=value);
const status=document.querySelector('#report-status');
try {
 const hasContent=report.partyCount>0||report.programCount>0;
 set('sourceCoverage',hasContent?`${Math.round(report.sourceCoverage*100)} %`:'-');
 set('partyCount',report.partyCount||'-'); set('programCount',report.programCount||'-'); set('externalConnections',report.externalConnections);
 status.textContent=hasContent?`Datenstand ${report.generatedAt} · ${report.status}`:'Noch keine redaktionell geprüften Inhalte · Kennzahlen folgen mit den ersten Belegen.';
} catch { status.textContent='Der Neutralitäts-Report ist gerade nicht verfügbar.'; }
const button=document.querySelector('#theme');
let saved=null; try { saved=localStorage.getItem('abwaegen-theme'); } catch { /* dark remains default */ }
if(saved==='light'||saved==='dark')document.body.dataset.theme=saved;
const syncThemeLabel=()=>{button.textContent=(document.body.dataset.theme||'dark')==='dark'?'Hell':'Dunkel';}; syncThemeLabel();
button?.addEventListener('click',()=>{const current=document.body.dataset.theme||'dark';const next=current==='dark'?'light':'dark';document.body.dataset.theme=next;try{localStorage.setItem('abwaegen-theme',next)}catch{}syncThemeLabel()});
