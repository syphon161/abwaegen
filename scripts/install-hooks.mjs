import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const sourceDir = path.join(root, 'scripts', 'hooks');
const hooksDir = path.resolve(root, execFileSync('git', ['rev-parse', '--git-path', 'hooks'], { encoding: 'utf8' }).trim());

if (!fs.existsSync(sourceDir)) {
  console.error(`No hooks found in ${sourceDir}`);
  process.exit(1);
}

fs.mkdirSync(hooksDir, { recursive: true });

for (const name of fs.readdirSync(sourceDir)) {
  const source = path.join(sourceDir, name);
  if (!fs.statSync(source).isFile()) continue;
  // Git hooks must run with LF endings, even when the working tree uses CRLF.
  const content = fs.readFileSync(source, 'utf8').replace(/\r\n/g, '\n');
  const target = path.join(hooksDir, name);
  if (fs.existsSync(target)) {
    const existing = fs.readFileSync(target, 'utf8');
    if (existing !== content && !existing.includes('abwaegen-managed hook')) {
      fs.writeFileSync(target + '.bak', existing);
      console.log(`Existing ${name} backed up to ${name}.bak`);
    }
  }
  fs.writeFileSync(target, content);
  if (process.platform !== 'win32') fs.chmodSync(target, 0o755);
  console.log(`Installed ${name} -> ${path.relative(root, target)}`);
}
