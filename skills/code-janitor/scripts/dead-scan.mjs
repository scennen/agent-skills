#!/usr/bin/env node
/**
 * Code Janitor: static cleanup candidate scanner.
 *
 * Checks:
 *  1. Orphan files: no incoming imports and not an entry point.
 *  2. Unused exports: export name does not appear outside the declaring file.
 *  3. Unimported dependencies: package in package.json is not imported
 *     and not mentioned in sources, npm scripts, or configs.
 *
 * This script deletes and modifies nothing. The report is a starting point
 * for manual verification using references/01-dead-code-playbook.md.
 *
 * Usage:
 *   node dead-scan.mjs [directory] [--json] [--strict] [--entry=path]...
 *
 * Exit codes: 0 — always (except launch error); with --strict — 1 if candidates found.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const isJson = args.includes('--json');
const strict = args.includes('--strict');
const entryArgs = args.filter((a) => a.startsWith('--entry=')).map((a) => a.slice('--entry='.length));
const rootArg = args.find((a) => !a.startsWith('--')) ?? '.';
const ROOT = path.resolve(rootArg);

if (!fs.existsSync(ROOT)) {
  console.error(`❌ Directory not found: ${ROOT}`);
  process.exit(2);
}

const SRC_EXT = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.output', '.turbo', '.cache', '.verify', '.design']);

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(path.join(dir, entry.name));
      continue;
    }
    const ext = path.extname(entry.name);
    if (SRC_EXT.has(ext) || entry.name === 'package.json') yield path.join(dir, entry.name);
  }
}

const files = [...walk(ROOT)].filter((f) => path.basename(f) !== 'package.json');
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const contents = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
const fileSet = new Set(files.map((f) => path.resolve(f)));
const RESOLVE_CANDIDATES = ['', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.d.ts',
  '/index.js', '/index.mjs', '/index.cjs', '/index.jsx', '/index.ts', '/index.tsx'];

function resolveSpec(fromDir, spec) {
  if (!spec.startsWith('.') && !spec.startsWith('/')) return null;
  const base = spec.startsWith('/') ? path.join(ROOT, spec) : path.resolve(fromDir, spec);
  for (const cand of RESOLVE_CANDIDATES) {
    if (fileSet.has(base + cand)) return base + cand;
  }
  return null;
}

// --- Import graph ---
const IMPORT_RE = /(?:import\s+(?:[^'"]*?\s+from\s+)?|export\s+[^'"]*?\s+from\s+|require\()\s*['"]([^'"]+)['"]/g;
const DYNAMIC_RE = /import\(\s*['"]([^'"]+)['"]\s*\)/g;

const importers = new Map(files.map((f) => [path.resolve(f), new Set()]));
for (const f of files) {
  const src = contents.get(f);
  for (const re of [IMPORT_RE, DYNAMIC_RE]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(src)) !== null) {
      const resolved = resolveSpec(path.dirname(f), m[1]);
      if (resolved) importers.get(resolved)?.add(path.resolve(f));
    }
  }
}

// --- Entry points ---
const entries = new Set();
const addEntry = (abs) => {
  if (!abs) return;
  if (fileSet.has(abs)) { entries.add(abs); return; }
  for (const cand of RESOLVE_CANDIDATES) {
    if (fileSet.has(abs + cand)) { entries.add(abs + cand); return; }
  }
};

let pkg = null;
const pkgPath = path.join(ROOT, 'package.json');
if (fs.existsSync(pkgPath)) {
  try { pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')); } catch { pkg = null; }
  if (pkg) {
    for (const key of ['main', 'module', 'browser']) {
      if (typeof pkg[key] === 'string') addEntry(path.resolve(ROOT, pkg[key]));
    }
    const bin = pkg.bin;
    if (typeof bin === 'string') addEntry(path.resolve(ROOT, bin));
    else if (bin && typeof bin === 'object') for (const v of Object.values(bin)) addEntry(path.resolve(ROOT, String(v)));
    const walkExports = (node) => {
      if (typeof node === 'string') addEntry(path.resolve(ROOT, node));
      else if (node && typeof node === 'object') for (const v of Object.values(node)) walkExports(v);
    };
    if (pkg.exports) walkExports(pkg.exports);
  }
}
for (const f of files) {
  const r = rel(f);
  const base = path.basename(r);
  if (/^(index|main|app|server)\.[cm]?[jt]sx?$/.test(base)) entries.add(path.resolve(f));
  if (/\.(test|spec|e2e)\.[cm]?[jt]sx?$/.test(base)) entries.add(path.resolve(f));
  if (/(^|\/)(__tests__|e2e|tests?)\//.test(r)) entries.add(path.resolve(f));
  if (/\.(config|conf)\.[cm]?[jt]s$/.test(base)) entries.add(path.resolve(f));
  if (/^(vite|vitest|next|nuxt|svelte|astro|tailwind|postcss|playwright|eslint|prettier)\.[cm]?[jt]s$/.test(base)) entries.add(path.resolve(f));
  if (/^(middleware|proxy)\.[cm]?[jt]sx?$/.test(base)) entries.add(path.resolve(f));
  // File-based framework routes (Next.js App Router and similar)
  if (/^(page|layout|loading|error|route|template|not-found|default|opengraph-image)\.[cm]?[jt]sx?$/.test(base)) entries.add(path.resolve(f));
}
for (const e of entryArgs) addEntry(path.resolve(ROOT, e));

const orphans = files
  .filter((f) => !entries.has(path.resolve(f)) && (importers.get(path.resolve(f))?.size ?? 0) === 0)
  .map(rel)
  .sort();

// --- Unused exports ---
const exportNames = new Map(); // file -> [names]
for (const f of files) {
  const src = contents.get(f);
  const names = new Set();
  const patterns = [
    /export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g,
    /export\s+class\s+([A-Za-z_$][\w$]*)/g,
    /export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g,
    /export\s+interface\s+([A-Za-z_$][\w$]*)/g,
    /export\s+type\s+([A-Za-z_$][\w$]*)/g,
    /export\s+enum\s+([A-Za-z_$][\w$]*)/g
  ];
  for (const re of patterns) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(src)) !== null) names.add(m[1]);
  }
  // Block: export { a, b as c }
  const blockRe = /export\s*\{([^}]+)\}/g;
  let bm;
  while ((bm = blockRe.exec(src)) !== null) {
    for (const part of bm[1].split(',')) {
      const cleaned = part.trim();
      if (!cleaned || cleaned.startsWith('type ')) continue;
      const alias = cleaned.split(/\s+as\s+/);
      const exported = (alias.length === 2 ? alias[1] : alias[0]).trim();
      if (/^[A-Za-z_$][\w$]*$/.test(exported) && exported !== 'default') names.add(exported);
    }
  }
  if (names.size > 0) exportNames.set(f, [...names]);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const unusedExports = [];
for (const [f, names] of exportNames) {
  const elsewhere = files.filter((o) => o !== f).map((o) => contents.get(o)).join('\n');
  for (const name of names) {
    const re = new RegExp(`\\b${escapeRe(name)}\\b`);
    if (!re.test(elsewhere)) unusedExports.push({ file: rel(f), name });
  }
}
unusedExports.sort((a, b) => a.file.localeCompare(b.file) || a.name.localeCompare(b.name));

// --- Unimported dependencies ---
// Check more than imports: a package may work via config (postcss, tailwind)
// or via npm scripts. Strong signal — import/require; weak — any mention.
const unusedDeps = [];
if (pkg) {
  const escapeDep = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const allSrc = files.map((f) => contents.get(f)).join('\n');
  const scriptsRaw = JSON.stringify(pkg.scripts ?? {});
  const check = (depMap, kind) => {
    for (const dep of Object.keys(depMap ?? {})) {
      if (dep.startsWith('@types/')) continue;
      const importRe = new RegExp(`(?:from\\s*|require\\(\\s*|import\\s*\\(\\s*|import\\s+)['"]${escapeDep(dep)}(?:[/'"]|$)`);
      if (importRe.test(allSrc)) continue;
      // Weak signal: mention in sources (configs with object keys) or npm scripts
      if (allSrc.includes(dep) || scriptsRaw.includes(dep)) continue;
      unusedDeps.push({ name: dep, kind });
    }
  };
  check(pkg.dependencies, 'dependencies');
  check(pkg.devDependencies, 'devDependencies');
}
unusedDeps.sort((a, b) => a.name.localeCompare(b.name));

const total = orphans.length + unusedExports.length + unusedDeps.length;

const report = {
  root: rel(ROOT) || '.',
  scannedFiles: files.length,
  orphans,
  unusedExports,
  unusedDeps,
  totalCandidates: total
};

if (isJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('🧹 Code Janitor: cleanup candidate scan (nothing deleted)\n');
  console.log(`Root: ${ROOT}`);
  console.log(`Source files scanned: ${files.length}\n`);

  console.log(`📁 Orphan files (0 incoming imports, not entry points): ${orphans.length}`);
  for (const o of orphans) console.log(`   - ${o}`);

  console.log(`\n🔤 Unreferenced exports outside file: ${unusedExports.length}`);
  for (const e of unusedExports) console.log(`   - ${e.file}: ${e.name}`);

  console.log(`\n📦 Unimported dependencies: ${unusedDeps.length}`);
  for (const d of unusedDeps) console.log(`   - ${d.name} (${d.kind})`);

  console.log(`\nTotal candidates: ${total}`);
  console.log('This report is a starting point for manual verification.');
  console.log('Classify each candidate using references/03-safe-deletion-protocol.md (R0/R1/R2).');
}

process.exit(strict && total > 0 ? 1 : 0);
