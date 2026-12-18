import report from './data/neutrality-report.json';
const set=(key,value)=>document.querySelectorAll(`[data-metric="${key}"]`).forEach(el=>el.textContent=value);
set('sourceCoverage',`${Math.round(report.sourceCoverage*100)} %`);set('partyCount',report.partyCount);set('programCount',report.programCount);set('externalConnections',report.externalConnections);
document.querySelector('#report-status').textContent=`Datenstand ${report.generatedAt} · ${report.status}`;
const button=document.querySelector('#theme');const saved=localStorage.getItem('politix-theme');if(saved==='light'||saved==='dark')document.body.dataset.theme=saved;button?.addEventListener('click',()=>{const next=document.body.dataset.theme==='dark'?'light':'dark';document.body.dataset.theme=next;localStorage.setItem('politix-theme',next)});
