import fs from 'node:fs';
import path from 'node:path';

const swPath = path.join(process.cwd(), 'public', 'sw.js');
const content = fs.readFileSync(swPath, 'utf8');
const version = 'abwaegen-v' + Date.now();
const updated = content.replace(/const CACHE = '[^']*';/, `const CACHE = '${version}';`);
fs.writeFileSync(swPath, updated);
console.log('SW cache version bumped to:', version);
