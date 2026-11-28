#!/usr/bin/env node
/**
 * plan-watch — quality bar weakening detector in git diff.
 *
 * Usage:
 *   node plan-watch.mjs <repo-root>             # working diff against HEAD
 *   node plan-watch.mjs <repo-root> --staged    # staged (git diff --cached)
 *   node plan-watch.mjs <repo-root> --against <rev>
 *   node plan-watch.mjs <repo-root> --json
 *   node plan-watch.mjs --selftest               # without git: on built-in diff
 *
 * Detects: linter/type suppressions, .only/.skip weakening, lowered thresholds
 * (coverage/threshold/budget/min/max on the same line as the old value),
 * deleted test files, stripped assertions in tests.
 *
 * Exit codes: 0 — bar intact; 1 — findings; 2 — usage error; 3 — not a git repo.
 */
import { execFileSync } from 'node:child_process';

const SUPPRESS = /@ts-ignore|@ts-nocheck|@ts-expect-error|eslint-disable|#\s*type:\s*ignore|nolint|NOSONAR|pragma:\s*no\s*cover/;
const TEST_WEAKEN = /\.(only|skip|todo)\s*\(/;
const KEYLINE = /threshold|budget|coverage|minimum|maximum|\bmin\b|\bmax\b/i;
const ASSERTISH = /expect\(|assert|toBe\(|toEqual\(|toThrow\(|toHaveBeen/;
const TESTFILE = /(^|\/)(__tests__|test|tests|spec)(\/|$)|\.(test|spec)\.[cm]?[jt]sx?$|_test\.[cm]?[jt]sx?$/i;

function biggestNumber(s) {
  const nums = [...String(s).matchAll(/\d+(?:[.,]\d+)?/g)].map(m => Number(m[0].replace(',', '.')));
  return nums.length ? Math.max(...nums) : null;
}

export function classify(diffText) {
  const findings = [];
  let currentFile = null;
  let assertAdded = 0, assertRemoved = 0;
  const flushAsserts = () => {
    if (currentFile && assertRemoved > assertAdded && TESTFILE.test(currentFile)) {
      findings.push({ id: 'ASSERT-STRIPPED', file: currentFile, detail: `assertions removed without replacement: -${assertRemoved} / +${assertAdded}` });
    }
    assertAdded = 0; assertRemoved = 0;
  };
  let prevMinus = null;
  for (const line of diffText.split('\n')) {
    if (line.startsWith('diff --git ')) { flushAsserts(); currentFile = (line.match(/b\/(.+)$/) || [])[1] || null; prevMinus = null; continue; }
    if (/^deleted file mode/.test(line) && currentFile && TESTFILE.test(currentFile)) {
      findings.push({ id: 'TEST-DELETED', file: currentFile, detail: 'test file deleted in diff' });
      continue;
    }
    if (line.startsWith('-') && !line.startsWith('---')) {
      prevMinus = line.slice(1);
      if (currentFile && TESTFILE.test(currentFile) && ASSERTISH.test(prevMinus)) assertRemoved++;
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) {
      const add = line.slice(1);
      // Prose (.md) is not executed — @ts-ignore in text is not a suppression. Same for other text files (.txt).
      const isProse = currentFile && /\.(md|mdx|txt|rst)$/i.test(currentFile);
      if (SUPPRESS.test(add) && !isProse) findings.push({ id: 'SUPPRESS', file: currentFile, detail: `suppression added: ${add.trim().slice(0, 80)}` });
      if (currentFile && TESTFILE.test(currentFile)) {
        if (TEST_WEAKEN.test(add)) findings.push({ id: 'TEST-WEAKEN', file: currentFile, detail: `test weakened: ${add.trim().slice(0, 80)}` });
        if (ASSERTISH.test(add)) assertAdded++;
      }
      if (prevMinus && KEYLINE.test(prevMinus) && KEYLINE.test(add)) {
        const before = biggestNumber(prevMinus), after = biggestNumber(add);
        if (before !== null && after !== null && after < before) {
          findings.push({ id: 'BAR-LOWERED', file: currentFile, detail: `threshold lowered ${before} → ${after}: ${add.trim().slice(0, 80)}` });
        }
      }
      prevMinus = null;
      continue;
    }
    if (!line.startsWith('+') && !line.startsWith('-')) prevMinus = null;
  }
  flushAsserts();
  return findings;
}

const SELFTEST_DIFF = `diff --git a/src/util.ts b/src/util.ts
index 111..222 100644
--- a/src/util.ts
+++ b/src/util.ts
@@ -1,3 +1,3 @@
-const x = parse(raw) // @ts-ignore
+const x = parse(raw) // ship it
+// @ts-ignore
 export const y = 1
diff --git a/src/a.test.ts b/src/a.test.ts
index 333..444 100644
--- a/src/a.test.ts
+++ b/src/a.test.ts
@@ -1,5 +1,3 @@
-expect(a).toBe(1)
-expect(b).toEqual(2)
-expect(c).toThrow()
+expect(a).toBe(1)
+it.only('only this test', () => {})
diff --git a/package.json b/package.json
index 555..666 100644
--- a/package.json
+++ b/package.json
@@ -10,3 +10,3 @@
-  "coverage": { "threshold": 80 }
+  "coverage": { "threshold": 70 }
diff --git a/old.spec.ts b/old.spec.ts
deleted file mode 100644
--- a/old.spec.ts
+++ /dev/null
@@ -1,3 +0,0 @@
-x
`;

if (process.argv.includes('--selftest')) {
  const findings = classify(SELFTEST_DIFF);
  const ids = findings.map(f => f.id);
  const need = ['SUPPRESS', 'TEST-WEAKEN', 'BAR-LOWERED', 'TEST-DELETED', 'ASSERT-STRIPPED'];
  const missing = need.filter(n => !ids.includes(n));
  console.log(missing.length === 0 ? 'PLAN-WATCH selftest: ok (5/5 signals)' : `PLAN-WATCH selftest: FAIL, missing signals: ${missing.join(', ')}`);
  process.exit(missing.length === 0 ? 0 : 1);
}

const args = process.argv.slice(2);
const json = args.includes('--json');
const staged = args.includes('--staged');
const ai = args.indexOf('--against');
const root = args.find(a => !a.startsWith('--'));
if (!root) { console.error('Usage: plan-watch.mjs <repo-root> [--staged|--against <rev>] [--json]'); process.exit(2); }
const gitArgs = ai !== -1 ? ['diff', args[ai + 1]] : staged ? ['diff', '--cached'] : ['diff', 'HEAD'];
let diff;
try { diff = execFileSync('git', gitArgs, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); }
catch (e) { console.error(`plan-watch: git diff failed: ${e.message}`); process.exit(3); }
const findings = classify(diff);
if (json) { console.log(JSON.stringify({ findings }, null, 2)); process.exit(findings.length ? 1 : 0); }
if (findings.length === 0) { console.log('✅ Bar intact: no suppressions, weakened tests, or lowered thresholds in diff.'); process.exit(0); }
console.log(`⚠️ Quality bar weakened (${findings.length}):`);
for (const f of findings) console.log(`  [${f.id}] ${f.file ?? '?'} — ${f.detail}`);
console.log('\nRestore the bar or get explicit owner "yes" in the PR.');
process.exit(1);
