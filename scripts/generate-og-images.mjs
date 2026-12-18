import fs from 'fs';
import path from 'path';

const DIST = 'dist';
const base = path.join(DIST, 'og.png');
if (!fs.existsSync(base)) throw new Error('Missing dist/og.png');
const buf = fs.readFileSync(base);

function walk(d){ let out=[]; for(const e of fs.readdirSync(d,{withFileTypes:true})){ const p=path.join(d,e.name); if(e.isDirectory()) out.push(...walk(p)); else if(p.endsWith('.html')) out.push(p);} return out; }

const outDir = path.join(DIST, 'og');
fs.mkdirSync(outDir, { recursive: true });

const slugs = new Set();
for (const file of walk(DIST)) {
  const rel = path.relative(DIST, file).replace(/\\/g,'/');
  // derive pathname
  let pathname = '/' + rel.replace(/index\.html$/,'').replace(/\.html$/,'');
  if (!pathname.endsWith('/') && !pathname.endsWith('.html')) {
    // /404.html became /404.html -> /404
  }
  // normalize like Astro.url.pathname
  // for index.html files we got '/foo/' or '/'
  // for 404.html we got '/404.html' -> fix
  if (rel.endsWith('.html') && !rel.endsWith('index.html')) {
    pathname = '/' + rel.replace(/\.html$/,'');
  } else {
    pathname = '/' + rel.replace(/index\.html$/,'');
  }
  if (pathname !== '/' && !pathname.endsWith('/') && !pathname.match(/\/404$/) && !pathname.match(/\/offline$/) && !pathname.match(/\/placeholder$/)) {
    // keep as is
  }
  const slug = (pathname.replace(/\/$/, '') || '/home').replace(/^\//,'').replace(/[^a-zA-Z0-9-]/g,'-') || 'home';
  slugs.add(slug);
}

for (const slug of slugs) {
  fs.writeFileSync(path.join(outDir, slug + '.png'), buf);
}

console.log(`OG images: ${slugs.size} page-specific images generated in dist/og/.`);
