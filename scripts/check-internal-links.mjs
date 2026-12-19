import fs from 'fs';
import path from 'path';

const root = process.cwd();
const dist = path.join(root, 'dist');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

function normalizeInternal(raw) {
  if (!raw) return null;
  const value = raw.trim().replace(/&amp;/g, '&');
  if (!value || value.startsWith('#')) return null;
  if (/^(?:mailto:|tel:|data:|javascript:|blob:)/i.test(value)) return null;
  if (/^(?:https?:)?\/\//i.test(value)) return null;
  const clean = value.split('#')[0].split('?')[0];
  if (!clean) return null;
  return clean;
}

function resolveTarget(fromFile, href) {
  if (href.startsWith('/')) return path.join(dist, href.replace(/^\/+/, ''));
  return path.resolve(path.dirname(fromFile), href);
}

function existsTarget(target) {
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    return fs.existsSync(path.join(target, 'index.html'));
  }
  if (!path.extname(target)) {
    return fs.existsSync(path.join(target, 'index.html')) || fs.existsSync(target + '.html');
  }
  return false;
}

if (!fs.existsSync(dist)) {
  console.error('check-internal-links: dist/ not found. Run build first.');
  process.exit(2);
}

const files = walk(dist);
const broken = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = '/' + path.relative(dist, file).replace(/\\/g, '/');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const href = normalizeInternal(match[1]);
    if (!href) continue;
    const target = resolveTarget(file, href);
    if (!existsTarget(target)) {
      broken.push({ from: rel, href: match[1] });
    }
  }
}

if (broken.length > 0) {
  console.error(`check-internal-links: ${broken.length} broken internal link(s)`);
  for (const item of broken.slice(0, 200)) {
    console.error(`- ${item.from} -> ${item.href}`);
  }
  if (broken.length > 200) console.error(`... and ${broken.length - 200} more`);
  process.exit(1);
}

console.log(`check-internal-links: OK (${files.length} HTML files checked)`);
