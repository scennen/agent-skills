#!/usr/bin/env node

/**
 * Skill Forge: deterministic sync for shared CSV catalogs, scripts, and directives.
 * Sources of truth are fixed explicitly and do not depend on file mtime after git checkout:
 *   - data/*.csv         <- skills/web-ultimate-builder/data/ (or sole canonical skill)
 *   - scripts/search.mjs <- skills/skill-forge/scripts/lib/search.mjs
 *   - contrast.mjs       <- scripts/contrast.mjs -> skills/design-intelligence/scripts/contrast.mjs
 *   - AGENTS.md          <- AGENTS.md -> skills/web-ultimate-builder/AGENTS.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');

const args = process.argv.slice(2);
const sourceArgIdx = args.indexOf('--source');
const CANONICAL_DATA_SKILL = sourceArgIdx !== -1 ? args[sourceArgIdx + 1] : 'web-ultimate-builder';

console.log(`🔄 Skill Forge: Deterministic sync (CSV source: ${CANONICAL_DATA_SKILL})...\n`);

const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();

let syncCount = 0;

function syncFile(sourcePath, targetPath, label) {
  if (!fs.existsSync(sourcePath) || !fs.existsSync(targetPath)) return;
  const srcNorm = fs.readFileSync(sourcePath, 'utf-8').replace(/\r\n/g, '\n');
  const dstRaw = fs.readFileSync(targetPath, 'utf-8');
  if (dstRaw !== srcNorm) {
    console.log(`  Syncing: ${label}`);
    fs.writeFileSync(targetPath, srcNorm, 'utf-8');
    syncCount++;
  }
}

// 1. Sync shared CSV catalogs
const catalogMap = new Map();
for (const skill of skillDirs) {
  const dataDir = path.join(SKILLS_DIR, skill, 'data');
  if (!fs.existsSync(dataDir)) continue;
  for (const csvName of fs.readdirSync(dataDir).filter(f => f.toLowerCase().endsWith('.csv'))) {
    const fullPath = path.join(dataDir, csvName);
    const list = catalogMap.get(csvName) || [];
    list.push({ skill, path: fullPath });
    catalogMap.set(csvName, list);
  }
}

for (const [csvName, copies] of catalogMap) {
  if (copies.length < 2) continue;
  const canonical = copies.find(c => c.skill === CANONICAL_DATA_SKILL) || copies.slice().sort((a, b) => a.skill.localeCompare(b.skill))[0];
  const srcNorm = fs.readFileSync(canonical.path, 'utf-8').replace(/\r\n/g, '\n');

  for (const target of copies) {
    const dstRaw = fs.readFileSync(target.path, 'utf-8');
    if (dstRaw !== srcNorm) {
      console.log(`  CSV: ${canonical.skill} → ${target.skill} (data/${csvName})`);
      fs.writeFileSync(target.path, srcNorm, 'utf-8');
      syncCount++;
    }
  }
}

// 2. Sync search.mjs copies from canonical helper
const canonicalSearch = path.join(SKILLS_DIR, 'skill-forge/scripts/lib/search.mjs');
if (fs.existsSync(canonicalSearch)) {
  const srcNorm = fs.readFileSync(canonicalSearch, 'utf-8').replace(/\r\n/g, '\n');
  if (fs.readFileSync(canonicalSearch, 'utf-8') !== srcNorm) {
    fs.writeFileSync(canonicalSearch, srcNorm, 'utf-8');
  }
  for (const skill of skillDirs) {
    const copyPath = path.join(SKILLS_DIR, skill, 'scripts/search.mjs');
    syncFile(canonicalSearch, copyPath, `skill-forge/scripts/lib/search.mjs → ${skill}/scripts/search.mjs`);
  }
}

// 3. Sync contrast.mjs and AGENTS.md
syncFile(
  path.join(ROOT_DIR, 'scripts/contrast.mjs'),
  path.join(SKILLS_DIR, 'design-intelligence/scripts/contrast.mjs'),
  'scripts/contrast.mjs → design-intelligence/scripts/contrast.mjs'
);
syncFile(
  path.join(ROOT_DIR, 'AGENTS.md'),
  path.join(SKILLS_DIR, 'web-ultimate-builder/AGENTS.md'),
  'AGENTS.md → web-ultimate-builder/AGENTS.md'
);

if (syncCount === 0) {
  console.log('✅ All catalogs, scripts, and directives are already in sync.');
} else {
  console.log(`\n🎉 Successfully synchronized ${syncCount} file(s).`);
}
