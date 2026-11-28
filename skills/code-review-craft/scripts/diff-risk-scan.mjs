#!/usr/bin/env node
/**
 * diff-risk-scan — classifies changed PR files by review risk zone.
 *
 * Usage:
 *   node diff-risk-scan.mjs . [--base <ref>]   # zones from git diff <ref>...HEAD
 *   node diff-risk-scan.mjs . --files a.ts b.sql   # from list (for CI)
 *   node diff-risk-scan.mjs . --json
 *   node diff-risk-scan.mjs --selftest          # built-in self-test
 *
 * Exit codes: 0 — ok; 2 — usage error; 1 — failure.
 */
import { execFileSync } from 'node:child_process';

const ZONES = [
  { id: 'schema', depth: 'full: DDL, reversibility, RLS, locks', patterns: [/migrations?\//i, /\.sql$/i, /schema\.(ts|js|prisma)$/i, /prisma|drizzle|knex/i] },
  { id: 'auth', depth: 'full: permission checks on every entry, IDOR, escalation', patterns: [/auth|session|jwt|oauth|permission|authorize|acl|rbac/i] },
  { id: 'payments', depth: 'full: idempotency, integer money, webhooks', patterns: [/billing|payment|stripe|charge|invoice|promo|coupon|wallet|refund/i] },
  { id: 'public-contract', depth: 'contract: backward compatibility, RFC 7807', patterns: [/routes?\/|controllers?\/|openapi|swagger|\.proto$|\.graphql$|events?\//i] },
  { id: 'concurrency', depth: 'deep: races, transactions, submit idempotency', patterns: [/mutex|lock|concurr|queue|worker|scheduler|saga/i] },
  { id: 'errors', depth: 'standard: failure and partial-success handling', patterns: [/error|exception|catch/i] }
];

function classify(files) {
  const zones = [];
  for (const zone of ZONES) {
    const hit = files.filter(f => zone.patterns.some(p => p.test(f)));
    if (hit.length) zones.push({ id: zone.id, depth: zone.depth, files: hit });
  }
  return zones;
}

function selftest() {
  const files = ['src/billing/charge.ts', 'migrations/001_add_promo.sql', 'src/routes/checkout.ts', 'src/util/math.ts', 'src/auth/session.ts'];
  const zones = classify(files);
  const ids = zones.map(z => z.id);
  const ok = ids.includes('payments') && ids.includes('schema') && ids.includes('public-contract') && ids.includes('auth') && !ids.includes('concurrency');
  console.log(ok ? `DIFF-RISK-SCAN selftest: ok (${zones.length} zones from 5 files)` : `DIFF-RISK-SCAN selftest: FAIL (${ids.join(',')})`);
  process.exit(ok ? 0 : 1);
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) selftest();
const json = args.includes('--json');
const fi = args.indexOf('--files');
let files = [];
if (fi !== -1) {
  files = args.slice(fi + 1).filter(a => !a.startsWith('--'));
} else {
  const bi = args.indexOf('--base');
  const base = bi !== -1 ? args[bi + 1] : (process.env.DIFF_BASE || 'origin/main');
  try {
    files = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { cwd: process.cwd(), encoding: 'utf8' })
      .split('\n').map(s => s.trim()).filter(Boolean);
  } catch (e) {
    console.error(`diff-risk-scan: failed to get diff against "${base}": ${e.message}`);
    console.error('Use: --files a.ts b.sql … or specify --base <ref>');
    process.exit(2);
  }
}
if (files.length === 0) {
  console.log(json ? '{"zones":[],"note":"no changes found"}' : 'No changes found.');
  process.exit(0);
}
const zones = classify(files);
if (json) {
  console.log(JSON.stringify({ files: files.length, zones }, null, 2));
} else {
  console.log(`Changed files: ${files.length}`);
  if (zones.length === 0) console.log('No high-risk zones detected — review general zones 6–7.');
  for (const z of zones) {
    console.log(`\n[${z.id}] ${z.depth}`);
    for (const f of z.files) console.log(`  - ${f}`);
  }
  console.log('\nReview order: schema → auth → payments → public-contract → concurrency → errors → rest.');
}
