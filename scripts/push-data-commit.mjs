#!/usr/bin/env node
/**
 * Committet generierte Datendateien und pusht sie robust auf den Zielbranch.
 *
 * Ablauf:
 * 1. Änderungen an den übergebenen Pfaden stagen und bei Bedarf committen.
 * 2. Vor dem Push den aktuellen Remote-Stand holen.
 * 3. Ist der Remote-Stand weitergezogen, werden nur die eigenen geänderten
 *    Dateien auf den neuen Stand übertragen (kein force-push, parallele
 *    Commits auf anderen Dateien bleiben erhalten). AGENTS.md wird bei
 *    --refresh-agents-date anschließend frisch aus dem neuen Stand aktualisiert.
 * 4. Push ohne Force versuchen; bei erneutem Parallel-Commit den Vorgang
 *    wiederholen. So kann ein flacher Checkout keinen Lauf mehr durch
 *    "fetch first" verlieren.
 *
 * Aufruf:
 *   node scripts/push-data-commit.mjs --message "..." --branch main
 *     [--refresh-agents-date] [--attempts 5] [--output "$GITHUB_OUTPUT"]
 *     [--output-name changed] -- <pfad> [<pfad> ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();

function parseArgs(argv) {
  const out = {
    message: '',
    branch: '',
    refreshAgentsDate: false,
    attempts: 5,
    output: '',
    outputName: 'changed',
    paths: [],
  };
  const separator = argv.indexOf('--');
  const options = separator === -1 ? argv : argv.slice(0, separator);
  if (separator !== -1) out.paths = argv.slice(separator + 1);
  for (let i = 0; i < options.length; i++) {
    const arg = options[i];
    if (arg === '--message') out.message = options[++i] || '';
    else if (arg === '--branch') out.branch = options[++i] || '';
    else if (arg === '--refresh-agents-date') out.refreshAgentsDate = true;
    else if (arg === '--attempts') out.attempts = Math.max(1, Number.parseInt(options[++i], 10) || 5);
    else if (arg === '--output') out.output = options[++i] || '';
    else if (arg === '--output-name') out.outputName = options[++i] || 'changed';
    else if (arg === '--help' || arg === '-h') out.help = true;
    else throw new Error(`Unbekannte Option: ${arg}`);
  }
  return out;
}

function git(args, { allowFailure = false } = {}) {
  const res = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (res.error) throw res.error;
  if (res.status !== 0 && !allowFailure) {
    const detail = String(res.stderr || res.stdout || '').trim();
    throw new Error(`git ${args.join(' ')} fehlgeschlagen (Status ${res.status})${detail ? `: ${detail}` : ''}`);
  }
  return res;
}

function revParse(rev) {
  const res = git(['rev-parse', '--verify', rev], { allowFailure: true });
  return res.status === 0 ? res.stdout.trim() : '';
}

function writeOutput(file, name, value) {
  if (!file) return;
  fs.appendFileSync(file, `${name}=${value}\n`, 'utf8');
}

function hasStagedChanges() {
  return git(['diff', '--cached', '--quiet'], { allowFailure: true }).status !== 0;
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function changedPathsBetween(parent, commit) {
  const res = git(['diff', '--no-renames', '--name-only', '--diff-filter=ACMRD', parent, commit]);
  return res.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function existsInCommit(commit, repoPath) {
  return git(['cat-file', '-e', `${commit}:${repoPath}`], { allowFailure: true }).status === 0;
}

function reapplyCommitOnRemote({ ours, remote, message, refreshAgentsDate }) {
  const parent = revParse(`${ours}^`);
  if (!parent) throw new Error('Eigener Commit hat keinen Vorgänger');
  const paths = changedPathsBetween(parent, ours);
  const copyPaths = paths.filter((p) => !(refreshAgentsDate && p === 'AGENTS.md'));
  git(['reset', '--hard', remote]);
  const kept = [];
  const removed = [];
  for (const repoPath of copyPaths) {
    if (existsInCommit(ours, repoPath)) kept.push(repoPath);
    else removed.push(repoPath);
  }
  if (kept.length) git(['checkout', ours, '--', ...kept]);
  for (const repoPath of removed) {
    git(['rm', '-f', '--ignore-unmatch', '--', repoPath]);
  }
  if (refreshAgentsDate) {
    const res = spawnSync(process.execPath, ['scripts/update-agents-date.mjs'], { cwd: ROOT, encoding: 'utf8' });
    if (res.status !== 0) {
      throw new Error(`AGENTS.md-Datum aktualisieren fehlgeschlagen: ${String(res.stderr || res.stdout || '').trim()}`);
    }
    git(['add', '-A', '--', 'AGENTS.md']);
  }
  if (!hasStagedChanges()) {
    return { commit: remote, changed: false };
  }
  git(['commit', '-m', message]);
  return { commit: revParse('HEAD'), changed: true };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node scripts/push-data-commit.mjs --message "..." --branch main [--refresh-agents-date] [--output file] -- <paths...>');
    return;
  }
  if (!args.message) throw new Error('--message fehlt');
  if (!args.branch) throw new Error('--branch fehlt');
  if (!args.paths.length) throw new Error('Mindestens ein Pfad nach "--" erforderlich');
  const paths = args.paths.filter((p) => p && p !== '--');
  git(['config', 'user.name', 'github-actions[bot]']);
  git(['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
  git(['add', '-A', '--', ...paths]);
  if (!hasStagedChanges()) {
    console.log('No data changes.');
    writeOutput(args.output, args.outputName, 'false');
    return;
  }
  git(['commit', '-m', args.message]);
  let ourCommit = revParse('HEAD');
  let lastError = null;
  for (let attempt = 1; attempt <= args.attempts; attempt++) {
    try {
      // Aktuellen Remote-Stand holen; der flache Checkout am Laufbeginn kann
      // inzwischen veraltet sein.
      git(['fetch', '--depth', '1', 'origin', args.branch]);
      const remote = revParse('FETCH_HEAD');
      if (remote === ourCommit) {
        console.log(`Remote enthält den Daten-Commit bereits (${ourCommit.slice(0, 7)}).`);
        writeOutput(args.output, args.outputName, 'true');
        return;
      }
      const parent = revParse(`${ourCommit}^`);
      let toPush = ourCommit;
      let changed = true;
      if (remote && remote !== parent) {
        const reapplied = reapplyCommitOnRemote({
          ours: ourCommit,
          remote,
          message: args.message,
          refreshAgentsDate: args.refreshAgentsDate,
        });
        toPush = reapplied.commit;
        changed = reapplied.changed;
        if (!changed) {
          console.log('Remote-Stand enthält bereits identische Daten; kein neuer Commit nötig.');
          writeOutput(args.output, args.outputName, 'false');
          return;
        }
      }
      const push = git(['push', 'origin', `HEAD:${args.branch}`], { allowFailure: true });
      if (push.status === 0) {
        console.log(`Daten-Commit gepusht (${toPush.slice(0, 7)}, Versuch ${attempt}/${args.attempts}).`);
        writeOutput(args.output, args.outputName, 'true');
        return;
      }
      lastError = new Error(`git push fehlgeschlagen: ${String(push.stderr || push.stdout || '').trim()}`);
      console.warn(`[push-data] ${lastError.message} (Versuch ${attempt}/${args.attempts})`);
      ourCommit = toPush;
      if (attempt < args.attempts) sleep(1000 * attempt);
    } catch (e) {
      lastError = e;
      console.warn(`[push-data] ${e?.message || e} (Versuch ${attempt}/${args.attempts})`);
      if (attempt < args.attempts) sleep(1000 * attempt);
    }
  }
  throw lastError || new Error('Push fehlgeschlagen');
}

try {
  main();
} catch (e) {
  console.error(`[push-data] Fehler: ${e?.message || e}`);
  process.exit(1);
}
