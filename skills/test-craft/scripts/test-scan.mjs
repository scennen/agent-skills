#!/usr/bin/env node
/**
 * Test Craft: test quality scan (zero-dep).
 *
 * Modifies nothing — only detects signs of "checkbox tests".
 * Detects: assertionless tests, .skip/.only/.todo, hard waits
 * sleep/delay/waitFor >= 500 ms, toMatchSnapshot abuse,
 * empty catch {}, shared mutable setup between tests.
 *
 * Usage:
 *   node test-scan.mjs [dir] [--json] [--strict]
 * Exit codes: 0 — no issues; 1 — issues found (with --strict) or error; 2 — launch error.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const strict = args.includes('--strict');
const rootArg = args.find((a) => !a.startsWith('--')) ?? '.';
const ROOT = path.resolve(rootArg);
if (!existsSync(ROOT)) {
  console.error(`❌ Directory not found: ${ROOT}`);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.turbo', '.cache', 'vendor']);
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const TEST_DIR = /(^|\/)(__tests__|e2e|tests?)\//;

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(full);
      continue;
    }
    yield full;
  }
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const allFiles = [...walk(ROOT)];
const testFiles = allFiles.filter((f) => TEST_FILE.test(path.basename(f)) || TEST_DIR.test(rel(f)));

// Assertion patterns across popular test runners
const ASSERT = /\b(expect|assert|should|vi\.(expect|assert)|jest\.(expect|assert)|expectTypeOf|assertEqual|assertMatch|to\.)\b|\.(toBe|toEqual|toMatch|toThrow|toBeTruthy|toBeNull|toContain|toHaveBeenCalled|throws)\b/;
// Hard wait: sleep(N) / delay(N) / waitFor with ms constant >= 500
const SLEEP_MS = /\b(?:sleep|delay|wait|waitForTimeout)\s*\(\s*(?:1[0-9]{3}|[5-9][0-9]{2}|[0-9]{4,})\b|\bsetTimeout\s*\([^)]*,\s*(?:1[0-9]{3}|[5-9][0-9]{2}|[0-9]{4,})\s*\)/;
const SNAPSHOT = /\btoMatchSnapshot\b|\btoMatchInlineSnapshot\b/;
const SKIPONLY = /\.(skip|only|todo)\s*\(|\b(it|test|describe|x)\.(skip|only)\s*\(/;
const EMPTY_CATCH = /catch\s*(\([^)]*\))?\s*{\s*}/;
const MUTABLE_SHARED = /(^|\n)\s*(let|var)\s+\w+\s*=\s*(\[\s*\]|\{\s*\}|null|undefined)/;

const findings = [];
const fail = (file, rule, detail, line) => findings.push({ file: rel(file), rule, detail, line: line ?? null });

let totalAssertions = 0;
let totalTests = 0;
for (const file of testFiles) {
  let text = '';
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  const tests = (text.match(/\b(it|test)\s*\(/g) ?? []).length;
  totalTests += tests;
  const asserts = (text.match(new RegExp(ASSERT.source, 'g')) ?? []).length;
  totalAssertions += asserts;
  if (tests > 0 && asserts === 0) {
    fail(file, 'no-assertions', `${tests} test(s), 0 assertions — test proves nothing`);
  } else if (tests > 0 && asserts / tests < 1) {
    fail(file, 'assert-per-test<1', `${asserts} assertions for ${tests} tests — suspiciously low`);
  }
  const lines = text.split('\n');
  lines.forEach((lineText, i) => {
    if (SKIPONLY.test(lineText)) fail(file, 'skip-or-only', 'disabled or focused test', i + 1);
    if (SLEEP_MS.test(lineText)) fail(file, 'sleep-wait', 'hard wait ≥ 500 ms instead of condition/fake timers', i + 1);
    if (SNAPSHOT.test(lineText)) fail(file, 'snapshot-usage', 'snapshot: ensure it locks a decision, not a code copy', i + 1);
    if (EMPTY_CATCH.test(lineText)) fail(file, 'empty-catch', 'empty catch swallows test failure', i + 1);
  });
  if (MUTABLE_SHARED.test(text)) fail(file, 'shared-mutable-state', 'shared mutable variables across tests — flaky source');
}

// Group by rule for report
const byRule = {};
for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
const summary = {
  root: rel(ROOT) || '.',
  testFiles: testFiles.length,
  tests: totalTests,
  assertions: totalAssertions,
  assertPerTest: totalTests ? Number((totalAssertions / totalTests).toFixed(2)) : 0,
  findings: findings.length,
  byRule
};

if (asJson) {
  console.log(JSON.stringify({ summary, findings }, null, 2));
} else {
  console.log('🧪 Test Craft: test quality scan\n');
  console.log(`Root: ${ROOT}`);
  console.log(`Tests: ${summary.tests} in ${summary.testFiles} files · assertions: ${summary.assertions} (${summary.assertPerTest}/test)`);
  if (findings.length) {
    console.log(`\nFindings (${findings.length}):`);
    const ruleNames = {
      'no-assertions': 'no assertions',
      'assert-per-test<1': 'fewer than 1 assertion per test',
      'skip-or-only': '.skip / .only / .todo',
      'sleep-wait': 'hard wait',
      'snapshot-usage': 'toMatchSnapshot',
      'empty-catch': 'empty catch',
      'shared-mutable-state': 'shared mutable state'
    };
    for (const [rule, count] of Object.entries(byRule)) {
      console.log(`\n  [${ruleNames[rule] ?? rule}] × ${count}`);
      findings.filter((f) => f.rule === rule).slice(0, 10).forEach((f) => {
        console.log(`    - ${f.file}${f.line ? ':' + f.line : ''} — ${f.detail}`);
      });
    }
    console.log('\nNothing was deleted or modified. Clean up per test-craft protocol, one slice at a time.');
  } else {
    console.log('\n✅ No obvious signs of "checkbox tests" found.');
  }
}
process.exit(strict && findings.length ? 1 : 0);
