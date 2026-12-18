import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
const ignored=new Set(['.git','node_modules','dist','.astro','.runtime','.playwright-browsers','tmp']);
const patterns=[/syphon8@gmx\.de/i,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{12,}["']/i];
const files=[];
async function walk(dir='.') { for(const ent of await readdir(dir,{withFileTypes:true})){if(ent.isDirectory()){if(!ignored.has(ent.name))await walk(path.join(dir,ent.name));} else if(!['package-lock.json'].includes(ent.name))files.push(path.join(dir,ent.name));}}
await walk();let hits=[];
for(const file of files){try{const text=await readFile(file,'utf8');for(const pattern of patterns)if(pattern.test(text))hits.push(file)}catch{}}
if(hits.length){console.error(`Potential secret patterns found: ${hits.join(', ')}`);process.exit(1)}
console.log(`Secret scan passed (${files.length} source files checked).`);

