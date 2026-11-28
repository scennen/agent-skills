#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BUDGET_SCRIPT = path.join(ROOT, 'skills/web-ultimate-builder/scripts/budget-check.mjs');

console.log('🧪 Running budget-check.mjs fixture tests...');

// 1. Run against bad fixtures
const badTarget = path.join(ROOT, 'scripts/__fixtures__/bad');
const badResult = spawnSync(process.execPath, [BUDGET_SCRIPT, badTarget, '--json'], {
  encoding: 'utf8'
});

let badJson;
try {
  badJson = JSON.parse(badResult.stdout);
} catch (e) {
  console.error('❌ Failed to parse JSON output for bad fixtures:', badResult.stdout, badResult.stderr);
  process.exit(1);
}

const caughtRules = new Set(badJson.findings.map(f => f.rule));
const expectedRules = [
  'transition-all',
  'transition-layout',
  'focus-removed',
  'img-size',
  'img-size-fake',
  'img-alt',
  'empty-link',
  'placeholder',
  'empty-handler',
  'blur-blob',
  'animate-unapproved',
  'nested-radii',
  'prose-slop',
  'banned-cta'
];

const missing = expectedRules.filter(r => !caughtRules.has(r));
if (missing.length > 0) {
  console.error(`❌ budget-check missed expected rule(s) on bad fixtures: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`✅ Bad fixtures: caught all ${expectedRules.length} expected rules (${badJson.errors} errors, ${badJson.warnings} warnings)`);

// 2. Run against good fixtures
const goodTarget = path.join(ROOT, 'scripts/__fixtures__/good');
const goodResult = spawnSync(process.execPath, [BUDGET_SCRIPT, goodTarget, '--json'], {
  encoding: 'utf8'
});

let goodJson;
try {
  goodJson = JSON.parse(goodResult.stdout);
} catch (e) {
  console.error('❌ Failed to parse JSON output for good fixtures:', goodResult.stdout, goodResult.stderr);
  process.exit(1);
}

if (goodJson.errors > 0) {
  console.error(`❌ Good fixture produced unexpected errors (${goodJson.errors}):`, goodJson.findings);
  process.exit(1);
}
console.log(`✅ Good fixtures: 0 errors, clean pass!`);

console.log('🎉 Fixture tests passed!');
process.exit(0);
