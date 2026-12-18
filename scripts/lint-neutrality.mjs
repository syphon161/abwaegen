import { readdir, readFile } from 'node:fs/promises';
const files=await readdir('src/pages');
const bad=/(Wahl-O-Mat|beste Partei|schlechteste Partei)/i;
for(const f of files){const s=await readFile(`src/pages/${f}`,'utf8');if(bad.test(s))throw new Error(`Potentially evaluative language in ${f}`)}
console.log(`lint:neutrality passed for ${files.length} pages (no evaluative terms detected).`);
