import fs from 'fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DATA = path.join(ROOT, 'src/data');
const DATA_DIR = path.join(ROOT, 'data');

// Files to sync from src/data/ to data/
// These are the files that exist in both directories and need to be kept in sync
const SYNC_FILES = [
  'brief.json',
  'dawum-surveys.json',
  'landtagsseiten.json',
  'swiper.json',
  'sources.json',
  'landtagswahlen.json',
  'programme.json',
  'argument-themen.json',
  'elections.json',
  'wahlen.json',
  'btw2025.json',
  'btw2025-seats.json',
  'btw2025-wahlkreise.json',
  'compass.json',
  'germany-map.json',
  'landesparteien.json',
  'parties.json',
  'parties-missing.json',
  'versprechen.json',
  'neutrality-report.json',
  'schema.ts',
  'topics.json',
  'glossary.json',
  'source-profiles.json',
  'arguments.json',
  'btw25_gewaehlte',
  'btw25_kerg.csv',
  'btw25_kerg2.csv',
];

function fileExists(filePath) {
  try {
    fs.accessSync(filePath);
    return true;
  } catch {
    return false;
  }
}

function copyFile(src, dest) {
  const content = fs.readFileSync(src, 'utf8');
  fs.writeFileSync(dest, content, 'utf8');
  console.log(`  Synced: ${path.relative(ROOT, src)} -> ${path.relative(ROOT, dest)}`);
}

// Listet Dateien in data/ auf, die nicht vom Sync verwaltet werden.
// Sie werden NICHT automatisch gelöscht: darunter sind generierte Artefakte
// (z. B. programme-zusammenfassung.json, bias-woerter.json) und lokale Daten.
function reportUnmanagedFiles() {
  const dataFiles = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json') || f.endsWith('.csv') || f.endsWith('.geojson'));
  const syncSet = new Set(SYNC_FILES.map(f => path.basename(f)));

  for (const f of dataFiles) {
    const basename = path.basename(f);
    if (!syncSet.has(basename) && !['brief', 'programme', 'taten', 'landtagsseiten.json'].includes(basename)) {
      console.log(`  Info: nicht synchronisierte Datei in data/: ${f}`);
    }
  }
}

export async function syncData() {
  console.log('Syncing src/data/ -> data/\n');

  // Erst informieren, welche Dateien nicht verwaltet werden
  reportUnmanagedFiles();

  // Sync each file
  for (const filename of SYNC_FILES) {
    const srcPath = path.join(SRC_DATA, filename);
    const destPath = path.join(DATA_DIR, filename);

    if (fileExists(srcPath)) {
      copyFile(srcPath, destPath);
    } else {
      console.log(`  Skipped (not found in src/data): ${filename}`);
    }
  }

  console.log('\nSync complete.');
}

// Validate that src/data/ and data/ have matching files
export function validateSync() {
  let hasErrors = false;

  for (const filename of SYNC_FILES) {
    const srcPath = path.join(SRC_DATA, filename);
    const destPath = path.join(DATA_DIR, filename);

    if (fileExists(srcPath) && fileExists(destPath)) {
      const srcContent = fs.readFileSync(srcPath, 'utf8');
      const destContent = fs.readFileSync(destPath, 'utf8');

      if (srcContent !== destContent) {
        console.error(`MISMATCH: ${filename}`);
        console.error(`  src/data/ exists with content, data/ differs`);
        hasErrors = true;
      }
    } else if (!fileExists(srcPath) && fileExists(destPath)) {
      console.error(`MISMATCH: ${filename}`);
      console.error(`  Datei existiert nur in data/ - Quelle in src/data/ fehlt`);
      hasErrors = true;
    }
  }

  if (hasErrors) {
    console.error('\n❌ Sync validation FAILED: src/data/ and data/ have mismatched files');
    process.exit(1);
  } else {
    console.log('\n✅ Sync validation passed: all files match');
  }
}

export function checkFileMatch(filename) {
  const srcPath = path.join(SRC_DATA, filename);
  const destPath = path.join(DATA_DIR, filename);

  if (!fileExists(srcPath) || !fileExists(destPath)) {
    return { match: true, note: 'One side missing (new or removed file)' };
  }

  const srcContent = fs.readFileSync(srcPath, 'utf8');
  const destContent = fs.readFileSync(destPath, 'utf8');

  return {
    match: srcContent === destContent,
    srcHash: fs.readFileSync(srcPath).toString('hex').substring(0, 16),
    destHash: fs.readFileSync(destPath).toString('hex').substring(0, 16),
  };
}

export default { syncData, validateSync, checkFileMatch };

// Direktaufruf: node scripts/sync-data.mjs
import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await syncData();
}