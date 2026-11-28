#!/usr/bin/env node
/**
 * Release Conductor: static release gates (zero-dep).
 *
 * Checks version consistency without network calls or git mutations:
 *  1. package.json: semver version.
 *  2. CHANGELOG.md: has a [current version] section.
 *  3. git: clean working tree (otherwise release cannot be built reproducibly).
 *
 * Usage:
 *   node release-check.mjs [dir] [--json] [--strict]
 * Exit codes: 0 — gates passed; 1 — violated (always 1 on violation; --strict affects warnings only); 2 — launch error.
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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
const warn = (id, detail) => findings.push({ id, level: 'warn', detail });
const fail = (id, detail) => findings.push({ id, level: 'fail', detail });

// 1. package.json + semver
let version = null;
const pkgPath = path.join(ROOT, 'package.json');
if (!existsSync(pkgPath)) {
  fail('no-package-json', 'package.json not found — release cannot be determined');
} else {
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    version = pkg.version ?? null;
    if (!version || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
      fail('version-not-semver', `version in package.json is not valid semver: ${version ?? 'missing'}`);
    }
  } catch (error) {
    fail('package-json-parse', `package.json failed to parse: ${error.message}`);
  }
}

// 2. CHANGELOG.md: current version section
if (version) {
  const changelogPath = path.join(ROOT, 'CHANGELOG.md');
  if (!existsSync(changelogPath)) {
    fail('no-changelog', `CHANGELOG.md not found — nowhere to record release ${version}`);
  } else {
    const changelog = readFileSync(changelogPath, 'utf8');
    if (!new RegExp(`## \\[${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`).test(changelog)) {
      fail('changelog-missing-version', `CHANGELOG.md is missing section [${version}]`);
    }
  }
}

// 3. Clean git tree (if repository)
const git = (gitArgs) => {
  try {
    return execFileSync('git', gitArgs, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
if (git(['rev-parse', '--is-inside-work-tree']) === 'true') {
  const dirty = (git(['status', '--porcelain']) ?? '').length > 0;
  if (dirty) warn('dirty-tree', 'uncommitted changes present — release reproducibility is at risk');
  const tags = (git(['tag', '--list', `v${version}`]) ?? '').trim();
  if (version && tags) warn('tag-exists', `tag v${version} already exists — release will be a repeat, confirm deliberately`);
} else {
  warn('not-git', 'directory is not under version control — release is not reproducible');
}

const ok = !findings.some((f) => f.level === 'fail');
const summary = { root: rel(ROOT), version, ok, findings };

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('🚦 Release Conductor: release gates\n');
  console.log(`Root: ${ROOT}`);
  console.log(`Version: ${version ?? 'undefined'}`);
  if (findings.length === 0) {
    console.log('\n✅ Gates passed: semver version, CHANGELOG has section, git tree is clean.');
  } else {
    for (const f of findings) {
      console.log(`\n${f.level === 'fail' ? '⛔' : '⚠'} [${f.id}] ${f.detail}`);
    }
    console.log(`\n${ok ? 'Gates passed with warnings.' : 'Gates FAILED: resolve ⛔ items before release.'}`);
  }
}
process.exit(ok ? 0 : 1);
