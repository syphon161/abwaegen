const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data/programme-zusammenfassung.json','utf8'));
const bias = ['besser','endlich','stark','gerecht','gut'];
for (const p of data.parties) {
  for (const [tid, t] of Object.entries(p.topics||{})) {
    for (let i=0; i<(t.statements||[]).length; i++) {
      const txt = t.statements[i].text||'';
      const hits = bias.filter(w => {
        const re = new RegExp('(^|[^\\p{L}\\p{N}_])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')+')(?=[^\\p{L}\\p{N}_]|$)','iu');
        return re.test(txt);
      });
      if (hits.length>0) console.log(p.id+'/'+tid+'#'+(i+1)+': '+hits.join(',')+' => '+txt);
    }
  }
}
