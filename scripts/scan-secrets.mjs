import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const files=execFileSync('git',['ls-files'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean);
const patterns=[/syphon8@gmx\.de/i,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{12,}["']/i];
let hits=[];
for(const file of files){try{const text=readFileSync(file,'utf8');for(const pattern of patterns)if(pattern.test(text))hits.push(file)}catch{}}
if(hits.length){console.error(`Potential secret patterns found: ${hits.join(', ')}`);process.exit(1)}
console.log(`Secret scan passed (${files.length} tracked text files checked).`);
