import fs from 'fs';
import path from 'path';

const roots = ['src','data','scripts','public'];
const exts = new Set(['.astro','.ts','.tsx','.js','.mjs','.css','.json','.md','.yml','.yaml','.html','.txt','.xml']);
const bad = [];

function walk(dir){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const p = path.join(dir,e.name);
    if(e.isDirectory()) { walk(p); continue; }
    // This file contains the detector patterns themselves.
    if (p.replace(/\\/g,'/').endsWith('scripts/check-encoding.mjs')) continue;
    if(!exts.has(path.extname(e.name).toLowerCase())) continue;
    const text = fs.readFileSync(p,'utf8');
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      const checks = [
        ['replacement-char', /\uFFFD/],
        ['mojibake-utf8-latin1', /Ã¼|Ã¶|Ã¤|ÃŸ|Ã„|Ã\u2013|Ãœ/],
        ['mojibake-cp1252', /â€™|â€œ|â€\x9d|â€ž|â€“|â€”|â€¦|ðŸ/],
        ['broken-umlaut', /F\?r|F\?R|f\?r|\?ber|\?hn|\?ff|l\?sst|k\?nnen|m\?glich|w\?hlen|f\?nf|gr\?n|B\?ndnis|M\?nchen|D\?sseldorf|K\?ln|W\?rttemberg|Th\?ringen|S\?chs/],
        ['broken-pt-replacement', /Nãot|Nãordrhein|toLocaleDataString|sourceData|source2Data|sourceNãote|Não[a-zA-Z]|Não (?:recommendation|recommendations|entries|result|results|forecasts|upcoming|constituency|brief|election|shortcut|one|accounts|voting|party|opinion|storage|evaluative|neutrality|rating)\b/],
        ['broken-dash-placeholder', /Abwägen \? |\? independent/],
      ];
      for(const [name,re] of checks){
        if(re.test(line)) bad.push({file:p.replace(/\\/g,'/'), line:i+1, name, text:line.trim().slice(0,180)});
      }
      // Gezielter Schutz für CSS/Pseudo-Element-Inhalte: Dort führte
      // CP850/CP437-Mojibake zu sichtbaren Zeichen wie einem verstümmelten
      // Häkchen. Die Signaturen sind absichtlich auf content-Zeilen begrenzt,
      // damit beschädigte Kommentare nicht diesen Inhalts-Check auslösen.
      if (/content\s*:/.test(line) && /\.(css|astro)$/i.test(p)) {
        const contentMojibake = /\u00D4[\u00A3\u00C7\u00EA]|\u252C\u00C0|\u251C[\u255D\u00F1\u00A4]/;
        if (contentMojibake.test(line)) {
          bad.push({file:p.replace(/\\/g,'/'), line:i+1, name:'css-content-mojibake', text:line.trim().slice(0,180)});
        }
      }
    });
  }
}

for(const r of roots) if(fs.existsSync(r)) walk(r);

if (bad.length) {
  console.error('Encoding/Mojibake gefunden:');
  for (const b of bad.slice(0,80)) console.error(`- ${b.file}:${b.line} [${b.name}] ${b.text}`);
  if (bad.length > 80) console.error(`... und ${bad.length-80} weitere`);
  process.exit(1);
}
console.log('Encoding-Check OK (keine Mojibake-Muster gefunden).');
