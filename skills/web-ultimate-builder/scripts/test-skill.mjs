#!/usr/bin/env node

/**
 * Web Ultimate Builder: skill integrity test.
 * File inventory and minimum byte thresholds live in manifest.json.
 * The collection validator (skill-forge) checks manifest.json using the same rules.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT_DIR, 'manifest.json');

console.log('🧪 Running Web Ultimate Builder skill integrity test...\n');

let errors = 0;

function checkFile(relPath, minSize = 100) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ File missing: ${relPath}`);
    errors++;
    return;
  }
  const stat = fs.statSync(fullPath);
  if (stat.size < minSize) {
    console.error(`❌ File too small (${stat.size} bytes, min ${minSize}): ${relPath}`);
    errors++;
  } else {
    console.log(`✅ [OK] ${relPath} (${stat.size} bytes)`);
  }
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
} catch (error) {
  console.error(`❌ Failed to parse manifest.json: ${error.message}`);
  process.exit(1);
}

const checks = Array.isArray(manifest.checks) ? manifest.checks : [];
if (checks.length === 0) {
  console.error('❌ manifest.json has zero checks defined.');
  process.exit(1);
}

let lastGroup = null;
for (const check of checks) {
  if (!check || typeof check.path !== 'string') continue;
  if (check.group && check.group !== lastGroup) {
    console.log(`\n--- ${check.group} ---`);
    lastGroup = check.group;
  }
  checkFile(check.path, typeof check.minSize === 'number' ? check.minSize : 100);
}

console.log('\n======================================================');
if (errors === 0) {
  console.log('🎉 ALL INTEGRITY CHECKS PASSED! Skill is ready.');
} else {
  console.error(`💥 Found ${errors} integrity error(s).`);
  process.exit(1);
}
console.log('======================================================\n');
