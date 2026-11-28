#!/usr/bin/env node

/**
 * Skill Forge: Unified Verify Pipeline.
 *
 * Runs the full pre-release verification cycle across collection structure,
 * integrity checks, CSS/DOM budgets, security, backend, starters, prose, and tests.
 *
 * Exit codes:
 *   0 — All checks passed.
 *   1 — One or more checks failed (release blocked).
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');

const STEPS = [
  {
    name: '1. Skill collection validation (RFC4180, integrity, duplicates)',
    script: 'skills/skill-forge/scripts/validate.mjs',
    args: []
  },
  {
    name: '2. Web Ultimate Builder integrity test',
    script: 'skills/web-ultimate-builder/scripts/test-skill.mjs',
    args: []
  },
  {
    name: '3. Interactive examples budget check',
    script: 'skills/web-ultimate-builder/scripts/budget-check.mjs',
    args: ['skills/web-ultimate-builder/examples']
  },
  {
    name: '4. Pre-release security audit (SEC-01..34)',
    script: 'skills/security-audit/scripts/check.mjs',
    args: []
  },
  {
    name: '5. Trigger prompt evaluation (True/False Positives)',
    script: 'evals/run.mjs',
    args: []
  },
  {
    name: '6. Live DOM and geometric interface audit',
    script: 'skills/skill-forge/scripts/live-dom-audit.mjs',
    args: ['skills/web-ultimate-builder/examples/saas-dashboard.html']
  },
  {
    name: '7. ASD-STE100 prose and anti-slop linter (Strict)',
    script: 'skills/skill-forge/scripts/prose-check.mjs',
    args: ['skills', '--strict']
  },
  {
    name: '8. Backend SQL and API static analyzer',
    script: 'skills/backend-craft/scripts/backend-check.mjs',
    args: ['skills/backend-craft/templates']
  },
  {
    name: '9. Fixtures and Node unit test suite',
    script: 'scripts/test-fixtures.mjs',
    args: []
  },
  {
    name: '10. Starter OKLCH contrast check',
    script: 'scripts/contrast.mjs',
    args: []
  },
  {
    name: '11. Static starter budget check',
    script: 'skills/web-ultimate-builder/scripts/budget-check.mjs',
    args: ['starters/static-starter']
  },
  {
    name: '12. App starter budget check',
    script: 'skills/web-ultimate-builder/scripts/budget-check.mjs',
    args: ['starters/app-starter']
  },
  {
    name: '13. Node unit test suite (scripts/tests)',
    script: null,
    args: ['--test', 'scripts/tests/skills-suite.test.mjs']
  }
];

console.log('🚀 Starting full agent-skills verification pipeline...\n');
console.log(`Working directory: ${ROOT_DIR}\n`);

let totalPassed = 0;

for (let i = 0; i < STEPS.length; i++) {
  const step = STEPS[i];
  console.log(`\n======================================================`);
  console.log(`▶️  [Step ${i + 1}/${STEPS.length}] ${step.name}`);
  console.log(`======================================================\n`);

  const execArgs = step.script ? [path.join(ROOT_DIR, step.script), ...step.args] : [...step.args];
  const result = spawnSync(process.execPath, execArgs, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env: process.env
  });

  if (result.status !== 0) {
    console.error(`\n💥 VERIFICATION FAILED at step: ${step.name}`);
    console.error(`Exit code: ${result.status}`);
    process.exit(1);
  }

  totalPassed++;
}

console.log(`\n======================================================`);
console.log(`🎉 ALL ${totalPassed} VERIFICATION STEPS PASSED!`);
console.log(`The agent-skills repository is ready for release.`);
console.log(`======================================================\n`);

process.exit(0);
