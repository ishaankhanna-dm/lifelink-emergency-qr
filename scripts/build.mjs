import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

const SRC_DIR = path.join(process.cwd(), 'src');
const DIST_DIR = path.join(process.cwd(), 'dist');

const EXCLUDED_FILES = new Set([
  'test-suite.ts',
  'test-direct.ts',
  'test-http.ts',
  'build-client-bundle.ts'
]);

function cleanDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
  fs.mkdirSync(dirPath, { recursive: true });
}

function compileDirectory(srcDir, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });

  let count = 0;
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      count += compileDirectory(srcPath, path.join(outDir, entry.name));
      continue;
    }

    if (!entry.name.endsWith('.ts') || EXCLUDED_FILES.has(entry.name)) {
      continue;
    }

    const source = fs.readFileSync(srcPath, 'utf8');
    // Strip TypeScript syntax to produce valid standard ESM JavaScript
    let stripped = stripTypeScriptTypes(source, { mode: 'transform' });

    // Rewrite relative .ts import specifiers to .mjs
    stripped = stripped.replace(
      /(from\s+['"]\.\.?\/[^'"]+)\.ts(['"])/g,
      '$1.mjs$2'
    );
    stripped = stripped.replace(
      /(import\s*\(\s*['"]\.\.?\/[^'"]+)\.ts(['"]\s*\))/g,
      '$1.mjs$2'
    );
    stripped = stripped.replace(
      /(import\s+['"]\.\.?\/[^'"]+)\.ts(['"])/g,
      '$1.mjs$2'
    );

    const outName = entry.name.replace(/\.ts$/, '.mjs');
    const outPath = path.join(outDir, outName);
    fs.writeFileSync(outPath, stripped, 'utf8');
    count++;
  }
  return count;
}

console.log('Building LIFE-LINK production bundle...');
cleanDir(DIST_DIR);
const compiledCount = compileDirectory(SRC_DIR, DIST_DIR);
console.log(`[OK] Compiled ${compiledCount} modules into dist/`);
