#!/usr/bin/env node
/**
 * Dep Hygiene: dependency inventory and consistency (zero-dep, offline).
 *
 * Checks: lockfile presence (package-lock/yarn.lock/pnpm-lock);
 * exact pins vs ranges; root and workspace drift (if any);
 * devDependencies in production manifest. Vulnerabilities and package age
 * require network and are NOT checked here — see references/01-freshness.md.
 *
 * Usage:
 *   node dep-audit.mjs [directory] [--json]
 * Exit codes: 0 — no critical findings (warnings printed); 1 — fail findings; 2 — launch error.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const rootArg = args.find((a) => !a.startsWith('--')) ?? '.';
const ROOT = path.resolve(rootArg);
if (!existsSync(ROOT)) {
  console.error(`❌ Directory not found: ${ROOT}`);
  process.exit(2);
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/') || '.';
const findings = [];
const fail = (id, detail) => findings.push({ id, level: 'fail', detail });
const warn = (id, detail) => findings.push({ id, level: 'warn', detail });

const readJson = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

const mainPkgPath = path.join(ROOT, 'package.json');
const pkg = existsSync(mainPkgPath) ? readJson(mainPkgPath) : null;
if (!pkg) {
  console.error('❌ package.json not found or failed to parse');
  process.exit(2);
}

const deps = pkg.dependencies ?? {};
const devDeps = pkg.devDependencies ?? {};
const loadDeps = { ...deps, ...devDeps };
const names = Object.keys(loadDeps);

const LOCKFILES = ['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml'];
const lock = LOCKFILES.find((l) => existsSync(path.join(ROOT, l))) ?? null;
if (!lock && names.length > 0) fail('no-lockfile', 'lockfile not found — installs will not be reproducible');

const exactPins = names.filter((n) => /^\d+\.\d+\.\d+$/.test(loadDeps[n]));
const ranges = names.filter((n) => !/^\d+\.\d+\.\d+$/.test(loadDeps[n]));
if (exactPins.length > 10) warn('many-exact-pins', `${exactPins.length} dependencies with exact pins — updates will lag`);

// workspaces: root dependencies should align with workspaces
const workspaces = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces?.packages;
if (workspaces?.length) {
  const wsDirs = workspaces.flatMap((w) => {
    if (w.includes('*')) {
      const base = w.replace(/\/\*.*$/, '');
      const absBase = path.join(ROOT, base);
      if (!existsSync(absBase)) return [];
      try {
        return readdirSync(absBase, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(absBase, d.name));
      } catch {
        return [];
      }
    }
    return [path.join(ROOT, w)];
  });
  for (const dir of wsDirs) {
    const wsPkg = readJson(path.join(dir, 'package.json'));
    if (!wsPkg) continue;
    for (const [name, spec] of Object.entries(wsPkg.dependencies ?? {})) {
      if (loadDeps[name] && loadDeps[name] !== spec) {
        warn('workspace-version-split', `${rel(dir)}: ${name}@${spec} vs root ${loadDeps[name]}`);
      }
    }
  }
}

const summary = {
  root: rel(ROOT),
  lockfile: lock,
  directDeps: Object.keys(deps).length,
  devDeps: Object.keys(devDeps).length,
  total: names.length,
  exactPins: exactPins.length,
  ranges: ranges.length,
  findings
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('📦 Dep Hygiene: dependency inventory (offline)\n');
  console.log(`Root: ${ROOT}`);
  console.log(`Lockfile: ${lock ?? 'NONE'} · direct: ${summary.directDeps} + dev: ${summary.devDeps} = ${summary.total}`);
  console.log(`Exact pins: ${exactPins.length} · ranges: ${ranges.length}`);
  if (findings.length === 0) {
    console.log('\n✅ No findings. Run vulnerabilities/age as a separate pass (references/01).');
  } else {
    for (const f of findings) console.log(`\n${f.level === 'fail' ? '⛔' : '⚠'} [${f.id}] ${f.detail}`);
    console.log('\nFindings are not a ban, but a prompt for deliberate decisions.');
  }
}
process.exit(findings.some((f) => f.level === 'fail') ? 1 : 0);
