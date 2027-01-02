#!/usr/bin/env node
/**
 * Testet scripts/push-data-commit.mjs in temporären SHA-256-Repositories:
 * - Remote zieht mit einem parallelen Commit auf einer anderen Datei weiter.
 * - Eigene Datendatei wird auf den neuen Stand übertragen, ohne fremde Änderung zu verlieren.
 * - AGENTS.md wird nach dem Neuaufsetzen frisch aktualisiert und nicht überschrieben.
 * - Gelöschte Datendateien bleiben gelöscht.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const SCRIPT = path.resolve('scripts/push-data-commit.mjs');
let failed = 0;

function ok(name, cond) {
  if (!cond) { console.error('FAIL:', name); failed++; } else { console.log('ok -', name); }
}

function run(cwd, cmd, args, { allowFailure = false } = {}) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8' });
  if (res.error) throw res.error;
  if (res.status !== 0 && !allowFailure) {
    throw new Error(`${cmd} ${args.join(' ')} in ${cwd}: ${res.stderr || res.stdout}`);
  }
  return res;
}

function git(cwd, args, opts) {
  return run(cwd, 'git', args, opts);
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function setupRepo(root) {
  fs.mkdirSync(root, { recursive: true });
  const remote = path.join(root, 'remote.git');
  const work = path.join(root, 'work');
  const other = path.join(root, 'other');
  const remoteUrl = pathToFileURL(remote).href;
  run(root, 'git', ['init', '--bare', '--object-format=sha256', remote]);
  git(remote, ['symbolic-ref', 'HEAD', 'refs/heads/main']);
  run(root, 'git', ['init', '--object-format=sha256', work]);
  git(work, ['config', 'user.name', 'Test']);
  git(work, ['config', 'user.email', 'test@example.org']);
  git(work, ['checkout', '-b', 'main']);
  return { remote, work, other, remoteUrl };
}

function seedAndClone(ctx, files) {
  for (const [rel, content] of Object.entries(files)) write(path.join(ctx.work, rel), content);
  git(ctx.work, ['add', '-A']);
  git(ctx.work, ['commit', '-m', 'base']);
  git(ctx.work, ['remote', 'add', 'origin', ctx.remoteUrl]);
  git(ctx.work, ['push', '-u', 'origin', 'main']);
  run(path.dirname(ctx.work), 'git', ['clone', ctx.remoteUrl, ctx.other]);
  git(ctx.other, ['config', 'user.name', 'Other']);
  git(ctx.other, ['config', 'user.email', 'other@example.org']);
}

function pushFromOther(ctx, rel, content, message) {
  write(path.join(ctx.other, rel), content);
  git(ctx.other, ['add', '-A']);
  git(ctx.other, ['commit', '-m', message]);
  git(ctx.other, ['push', 'origin', 'main']);
}

function pullOther(ctx) {
  git(ctx.other, ['pull', '--ff-only', 'origin', 'main']);
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'push-data-test-'));
try {
  // Szenario 1: Remote zieht auf einer anderen Datei weiter.
  const ctx1 = setupRepo(path.join(root, 's1'));
  seedAndClone(ctx1, {
    'data/data.json': '{"v":"base"}\n',
    'code.txt': 'code base\n',
  });
  pushFromOther(ctx1, 'code.txt', 'code remote change\n', 'remote code change');
  write(path.join(ctx1.work, 'data/data.json'), '{"v":"fresh"}\n');
  const out1 = path.join(root, 'out1.txt');
  const res1 = spawnSync(process.execPath, [
    SCRIPT,
    '--message', 'data update',
    '--branch', 'main',
    '--attempts', '3',
    '--output', out1,
    '--', 'data/data.json',
  ], { cwd: ctx1.work, encoding: 'utf8' });
  ok('push-data-commit: Lauf auf vorgelaufenem Remote erfolgreich', res1.status === 0);
  ok('push-data-commit: changed=true geschrieben', fs.existsSync(out1) && fs.readFileSync(out1, 'utf8').includes('changed=true'));
  pullOther(ctx1);
  ok('push-data-commit: fremde Datei bleibt erhalten', fs.readFileSync(path.join(ctx1.other, 'code.txt'), 'utf8').trim() === 'code remote change');
  ok('push-data-commit: eigene Datendatei wird übernommen', fs.readFileSync(path.join(ctx1.other, 'data/data.json'), 'utf8').trim() === '{"v":"fresh"}');
  const log1 = git(ctx1.other, ['log', '--oneline', '-3']).stdout;
  ok('push-data-commit: eigener Commit liegt auf dem Remote-Commit', log1.includes('data update') && log1.includes('remote code change'));
  const out1b = path.join(root, 'out1b.txt');
  const res1b = spawnSync(process.execPath, [
    SCRIPT,
    '--message', 'data update',
    '--branch', 'main',
    '--output', out1b,
    '--', 'data/data.json',
  ], { cwd: ctx1.work, encoding: 'utf8' });
  ok('push-data-commit: ohne Änderung changed=false', res1b.status === 0 && fs.readFileSync(out1b, 'utf8').includes('changed=false'));

  // Szenario 2: AGENTS.md wird parallel geändert, Datendatei gelöscht.
  const ctx2 = setupRepo(path.join(root, 's2'));
  const agentsUpdater = [
    "import fs from 'node:fs';",
    "const file = 'AGENTS.md';",
    "const text = fs.readFileSync(file, 'utf8');",
    "fs.writeFileSync(file, text.replace(/Datum: .*/g, 'Datum: neu'));",
    '',
  ].join('\n');
  seedAndClone(ctx2, {
    'AGENTS.md': 'Projekt\nDatum: alt\n',
    'scripts/update-agents-date.mjs': agentsUpdater,
    'data/keep.json': '{"v":"base"}\n',
    'data/old.json': '{"v":"weg"}\n',
    'code.txt': 'code\n',
  });
  // Anderer Lauf ergänzt AGENTS.md, während unser flacher Checkout alt ist.
  pushFromOther(ctx2, 'AGENTS.md', 'Projekt\nDatum: alt\nZusatz: erhalten\n', 'remote agents change');
  // Eigener Lauf: Datum aktualisiert, Datei geändert, Datei gelöscht.
  run(ctx2.work, process.execPath, ['scripts/update-agents-date.mjs']);
  write(path.join(ctx2.work, 'data/keep.json'), '{"v":"fresh"}\n');
  fs.rmSync(path.join(ctx2.work, 'data/old.json'));
  const res2 = spawnSync(process.execPath, [
    SCRIPT,
    '--message', 'data update 2',
    '--branch', 'main',
    '--attempts', '3',
    '--refresh-agents-date',
    '--', 'data', 'AGENTS.md',
  ], { cwd: ctx2.work, encoding: 'utf8' });
  ok('push-data-commit: Lauf mit AGENTS-Refresh erfolgreich', res2.status === 0);
  pullOther(ctx2);
  const agents2 = fs.readFileSync(path.join(ctx2.other, 'AGENTS.md'), 'utf8');
  ok('push-data-commit: paralleler AGENTS-Zusatz bleibt erhalten', agents2.includes('Zusatz: erhalten'));
  ok('push-data-commit: AGENTS-Datum wird aktualisiert', agents2.includes('Datum: neu') && !agents2.includes('Datum: alt'));
  ok('push-data-commit: Datendatei geändert', fs.readFileSync(path.join(ctx2.other, 'data/keep.json'), 'utf8').trim() === '{"v":"fresh"}');
  ok('push-data-commit: gelöschte Datei bleibt gelöscht', !fs.existsSync(path.join(ctx2.other, 'data/old.json')));
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}

if (failed) {
  console.error(`push-data-commit tests failed: ${failed}`);
  process.exit(1);
}
console.log('push-data-commit tests passed');
