import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

// Nur Textdateien scannen – Binärdateien können keine lesbaren Secrets enthalten
// und erzeugen sonst Fehlalarme (z. B. in .exe/.toc).
const BINARY_EXTENSIONS = new Set([
  '.exe', '.dll', '.pyd', '.pyc', '.so', '.dylib', '.bin', '.toc', '.dat',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svgz',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.pdf', '.zip', '.gz', '.tar', '.7z', '.mp3', '.mp4', '.wav', '.mov',
  '.db', '.sqlite', '.sqlite3',
]);

const patterns = [
  /syphon8@gmx\.de/i,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{12,}["']/i,
  /gh[pousr]_[A-Za-z0-9]{36,}/,
  /github_pat_[A-Za-z0-9_]{22,}/,
  /AKIA[0-9A-Z]{16}/,
  /xox[baprs]-[A-Za-z0-9-]{10,}/,
];

const files = [];

try {
  // Bevorzugt: genau die Dateien, die git kennt (getrackt oder nicht ignoriert).
  // Das überspringt automatisch node_modules, dist und lokale Ignore-Verzeichnisse.
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  files.push(...output.split('\0').filter(Boolean));
} catch {
  // Fallback ohne git: Verzeichnisse mit bekannten Artefakten überspringen.
  const ignored = new Set(['.git', 'node_modules', 'dist', '.astro', '.runtime', '.playwright-browsers', 'tmp']);
  async function walk(dir = '.') {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!ignored.has(entry.name)) await walk(path.join(dir, entry.name));
      } else {
        files.push(path.join(dir, entry.name));
      }
    }
  }
  await walk();
}

const hits = [];
let scanned = 0;
for (const file of files) {
  if (file === 'package-lock.json') continue;
  if (BINARY_EXTENSIONS.has(path.extname(file).toLowerCase())) continue;
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\0')) continue; // Binärinhalt trotz Textendung
  scanned++;
  for (const pattern of patterns) {
    if (pattern.test(text)) {
      hits.push(file);
      break;
    }
  }
}

if (hits.length) {
  console.error(`Potential secret patterns found: ${hits.join(', ')}`);
  process.exit(1);
}
console.log(`Secret scan passed (${scanned} source files checked).`);
