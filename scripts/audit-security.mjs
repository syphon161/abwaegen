import { access, readFile, readdir } from 'node:fs/promises';
for (const file of ['src/pages/index.astro','src/styles.css','public/_headers','public/robots.txt']) await access(file);
const html=await readFile('src/pages/index.astro','utf8');
if (!html.includes('<html')) throw new Error('Missing HTML document');
console.log('audit:security: basic required-file checks passed (full browser audit pending).');
