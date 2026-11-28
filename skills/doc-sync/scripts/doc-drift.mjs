#!/usr/bin/env node
/**
 * Doc Sync: documentation drift against reality (zero-dep).
 *
 * Checks for the agent-skills collection:
 *  1. README.md catalog: skill row version == SKILL.md frontmatter version.
 *  2. Every skills/<name>/SKILL.md has a row in the README.md catalog.
 *  3. "# N skills" line in README.md matches the actual count of skills/ directories.
 *  4. package.json version has a section in CHANGELOG.md and it is first (latest entry).
 *  5. Links [`skills/<name>/`](skills/<name>/) in the catalog point to existing directories.
 *
 * Modifies nothing. Exit codes: 0 — no drift; 1 — drift found; 2 — usage error.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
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

// --- Reality: skills and their versions ---
const skillsDir = path.join(ROOT, 'skills');
const skillNames = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
  : [];
const frontmatterVersion = (name) => {
  const f = path.join(skillsDir, name, 'SKILL.md');
  if (!existsSync(f)) return null;
  const m = readFileSync(f, 'utf8').match(/^version:\s*(\d+\.\d+\.\d+[^\s]*)\s*$/m);
  return m ? m[1] : null;
};

// --- README.md ---
const readmePath = path.join(ROOT, 'README.md');
const readText = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null);
const readme = readText(readmePath);
const catalog = new Map(); // name -> version from catalog row
if (readme) {
  const row = /\|\s*\*\*`([a-z0-9-]+)`\*\*[^|]*\|\s*`([^`]+)`\s*\|/g;
  let m;
  while ((m = row.exec(readme)) !== null) catalog.set(m[1], m[2]);
} else {
  fail('no-readme', 'README.md not found');
}

for (const name of skillNames) {
  const actual = frontmatterVersion(name);
  const inCatalog = catalog.get(name);
  if (!inCatalog) fail('skill-not-in-catalog', `skills/${name} exists in repo, but is missing from README.md catalog`);
  else if (actual && inCatalog !== actual) fail('version-drift', `${name}: catalog ${inCatalog} ≠ frontmatter ${actual}`);
}
for (const name of catalog.keys()) {
  if (!skillNames.includes(name)) fail('catalog-ghost', `${name} is in catalog, but directory skills/${name} does not exist`);
}

// --- "# N skills" ---
const countMatch = readme?.match(/#\s*(\d+)\s*скилл/i);
if (countMatch) {
  if (Number(countMatch[1]) !== skillNames.length) fail('skills-count-drift', `README.md: "# ${countMatch[1]} skills" ≠ actual ${skillNames.length}`);
} else if (readme) {
  fail('skills-count-missing', 'README.md: "# N skills" line not found');
}

// --- Skill directory links in README ---
if (readme) {
  const link = /\(skills\/([a-z0-9-]+)\/\)/g;
  let m;
  while ((m = link.exec(readme)) !== null) {
    if (!existsSync(path.join(skillsDir, m[1]))) fail('dead-link', `README.md: link to non-existent skills/${m[1]}/`);
  }
}

// --- package.json ↔ CHANGELOG.md ---
const pkg = (() => {
  const p = path.join(ROOT, 'package.json');
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
  } catch {
    return null;
  }
})();
const changelogPath = path.join(ROOT, 'CHANGELOG.md');
const changelog = readText(changelogPath);
if (pkg?.version) {
  if (!changelog) {
    fail('no-changelog', 'CHANGELOG.md not found');
  } else {
    const section = new RegExp(`^## \\[${pkg.version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`, 'm');
    if (!section.test(changelog)) fail('changelog-missing-current', `CHANGELOG.md: missing section [${pkg.version}]`);
    const first = changelog.match(/^## \[([^\]]+)\]/m);
    if (first && first[1] !== pkg.version) fail('changelog-not-latest', `first CHANGELOG.md entry is [${first[1]}], but package.json is ${pkg.version}`);
  }
} else {
  fail('no-package-version', 'package.json: version undefined or file unparseable');
}

const ok = !findings.some((f) => f.level === 'fail');
const summary = { root: rel(ROOT), skills: skillNames.length, catalog: catalog.size, ok, findings };

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('📎 Doc Sync: documentation drift against reality\n');
  console.log(`Root: ${ROOT} · skills: ${skillNames.length} · catalog rows: ${catalog.size}`);
  if (findings.length === 0) {
    console.log('\n✅ No drift found: catalog, skill count, versions, and CHANGELOG are aligned.');
  } else {
    for (const f of findings) console.log(`\n⛔ [${f.id}] ${f.detail}`);
    console.log('\n⛔ Documentation drifted from reality. Fix before merging.');
  }
}
process.exit(ok ? 0 : 1);
