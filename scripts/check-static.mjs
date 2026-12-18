import { access, readFile } from 'node:fs/promises';
for (const path of ['public', 'public/index.html', 'public/_headers']) await access(path);
const html = await readFile('public/index.html', 'utf8');
if (!html.includes('<html')) throw new Error('public/index.html is not HTML');
console.log('Static build check passed: public/ contains index.html and _headers.');
