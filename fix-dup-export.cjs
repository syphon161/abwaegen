const fs = require('fs');
const file = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(file, 'utf8');

// Find the export block
const exportStart = content.indexOf('\nexport {\n');
const exportEnd = content.indexOf('\n};\n', exportStart);
if (exportStart === -1 || exportEnd === -1) {
  console.log('No export block found');
  process.exit(1);
}
const exportBlock = content.slice(exportStart, exportEnd + '};\n'.length);

// Extract exported names from the block
const exportedNames = new Set();
const lines = exportBlock.split('\n');
for (const line of lines) {
  const m = line.match(/^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*,?\s*$/);
  if (m) exportedNames.add(m[1]);
}
console.log('Exported names:', [...exportedNames].join(', '));

// Remove 'export ' from inline declarations that are also in the export block
for (const name of exportedNames) {
  // Match `export function NAME(` or `export const NAME =`
  const patterns = [
    new RegExp('export function ' + name + '\\(', 'g'),
    new RegExp('export const ' + name + ' =', 'g'),
    new RegExp('export let ' + name + ' =', 'g'),
    new RegExp('export var ' + name + ' =', 'g'),
  ];
  for (const re of patterns) {
    content = content.replace(re, (match) => match.replace('export ', ''));
  }
}

fs.writeFileSync(file, content);
console.log('Fixed duplicate exports');
