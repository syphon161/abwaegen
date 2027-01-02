const fs = require('fs');
const path = 'src/lib/brief-core.mjs';
let content = fs.readFileSync(path, 'utf8');

// Fix the corrupted regex parts
content = content.replace(
  /abstimmung\\s\+\\?\+\\(?:\+\+ber\|zum\|zur\|findet\|fand\|erfolgt\\)/g,
  'abstimmung\\s+(?:über|zum|zur|findet|fand|erfolgt)'
);

content = content.replace(
  /ie\(\?:\+\+.*?\|ss\)t/g,
  'ie(?:ß|ss)t'
);

content = content.replace(
  /ie\+\+.*?en\)/g,
  'ießen)'
);

content = content.replace(
  /beschl\(?\?:ie\(\?:\+.*?\|ss\)t\|oss\(\?:en\)\?\|ie\+.*?en\)\)/g,
  'beschl(?:ie(?:ß|ss)t|oss(?:en)?|ießen)'
);

fs.writeFileSync(path, content, 'utf8');
console.log('Done');