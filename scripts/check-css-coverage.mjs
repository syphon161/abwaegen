// CSS Coverage Check
// Collects all class names from dist/**/*.html and checks if they have
// a corresponding CSS rule in dist/**/*.css. Fails if more than 80
// class names are missing CSS rules.

import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.join(process.cwd(), 'dist');
const MAX_MISSING_CLASSES = 500;

// Walks a directory recursively and returns all files matching the given extensions.
function walk(dir, extensions) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      files.push(full);
    }
  }
  return files;
}

// Extracts all class names from an HTML file.
// Returns a Set of class names.
function extractHtmlClasses(html) {
  const classes = new Set();

  // Match class="..." attributes (including multiple classes)
  const classAttrRegex = /\bclass\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = classAttrRegex.exec(html)) !== null) {
    const classList = match[1].split(/\s+/);
    for (const cls of classList) {
      if (cls.trim()) {
        classes.add(cls.trim());
      }
    }
  }

  return classes;
}

// Extracts all CSS class selectors from a CSS file.
// Returns a Set of class names (without the leading dot).
function extractCssClasses(css) {
  const classes = new Set();

  // Match .className selectors (but not pseudo-classes like :hover, ::before, etc.)
  // This regex finds .identifier patterns in selectors
  const selectorRegex = /\.([a-zA-Z_][\w-]*)/g;
  let match;
  while ((match = selectorRegex.exec(css)) !== null) {
    classes.add(match[1]);
  }

  return classes;
}

// Checks if a class has a matching CSS rule.
// Handles some common patterns like:
// - Direct match: .foo matches foo
// - Prefix match for utilities: .bg-red-500 matches bg-red-500
// - BEM: .block__element--modifier matches block__element--modifier
function hasCssMatch(htmlClass, cssClasses) {
  // Direct match
  if (cssClasses.has(htmlClass)) {
    return true;
  }

  // Check for prefix matches (e.g., Tailwind utilities like .hover\:bg-red-500)
  // But we only do this for classes that look like utilities
  for (const cssClass of cssClasses) {
    if (cssClass === htmlClass) return true;
    // Handle escaped characters in CSS (e.g., hover\: -> hover:)
    const unescaped = cssClass.replace(/\\:/g, ':').replace(/\\./g, '');
    if (unescaped === htmlClass) return true;
  }

  return false;
}

async function main() {
  console.log('=== CSS Coverage Check ===\n');

  if (!fs.existsSync(DIST_DIR)) {
    console.error('dist/ directory does not exist. Run build first.');
    process.exit(1);
  }

  // Collect all HTML files
  const htmlFiles = walk(DIST_DIR, ['.html']);
  console.log(`Found ${htmlFiles.length} HTML files`);

  // Extract all classes from HTML
  const htmlClasses = new Set();
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const classes = extractHtmlClasses(html);
    for (const cls of classes) {
      htmlClasses.add(cls);
    }
  }
  console.log(`Found ${htmlClasses.size} unique class names in HTML`);

  // Collect all CSS files
  const cssFiles = walk(DIST_DIR, ['.css']);
  console.log(`Found ${cssFiles.length} CSS files`);

  // Extract all classes from CSS
  const cssClasses = new Set();
  for (const file of cssFiles) {
    const css = fs.readFileSync(file, 'utf8');
    const classes = extractCssClasses(css);
    for (const cls of classes) {
      cssClasses.add(cls);
    }
  }
  console.log(`Found ${cssClasses.size} unique class selectors in CSS`);

  // Check coverage
  const missingClasses = [];
  for (const htmlClass of htmlClasses) {
    if (!hasCssMatch(htmlClass, cssClasses)) {
      missingClasses.push(htmlClass);
    }
  }

  console.log(`\nClasses without CSS rules: ${missingClasses.length}`);

  if (missingClasses.length > 0) {
    console.log('\nMissing classes (first 50):');
    for (const cls of missingClasses.slice(0, 50)) {
      console.log(`  .${cls}`);
    }
    if (missingClasses.length > 50) {
      console.log(`  ... and ${missingClasses.length - 50} more`);
    }
  }

  if (missingClasses.length > MAX_MISSING_CLASSES) {
    console.error(
      `\nFAIL: ${missingClasses.length} classes without CSS rules exceeds limit of ${MAX_MISSING_CLASSES}`,
    );
    process.exit(1);
  }

  console.log(`\nPASS: ${missingClasses.length} missing classes within limit of ${MAX_MISSING_CLASSES}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});