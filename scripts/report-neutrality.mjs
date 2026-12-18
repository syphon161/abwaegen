import { writeFile } from 'node:fs/promises';
const report={generatedAt:new Date().toISOString().slice(0,10),sourceCoverage:0,partyCount:0,programCount:0,proContraBalance:null,briefSourceMix:{},externalConnections:0,status:'Seed-Daten; keine redaktionellen Inhalte'};
await writeFile('public/neutrality-report.json',JSON.stringify(report,null,2)+'\n');
console.log('Neutrality report generated from current seed counts.');
