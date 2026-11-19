#!/usr/bin/env node
/**
 * diff-risk-scan — классификация изменённых файлов PR по зонам риска ревью.
 *
 * Использование:
 *   node diff-risk-scan.mjs . [--base <ref>]   # зоны из git diff <ref>...HEAD
 *   node diff-risk-scan.mjs . --files a.ts b.sql   # из списка (для CI)
 *   node diff-risk-scan.mjs . --json
 *   node diff-risk-scan.mjs --selftest          # встроенная проверка
 *
 * Коды выхода: 0 — ок; 2 — ошибка использования; 1 — сбой.
 */
import { execFileSync } from 'node:child_process';

const ZONES = [
  { id: 'schema', depth: 'полная: DDL, обратимость, RLS, блокировки', patterns: [/migrations?\//i, /\.sql$/i, /schema\.(ts|js|prisma)$/i, /prisma|drizzle|knex/i] },
  { id: 'auth', depth: 'полная: проверки прав на каждом входе, IDOR, эскалация', patterns: [/auth|session|jwt|oauth|permission|authorize|acl|rbac/i] },
  { id: 'payments', depth: 'полная: идемпотентность, целые деньги, вебхуки', patterns: [/billing|payment|stripe|charge|invoice|promo|coupon|wallet|refund/i] },
  { id: 'public-contract', depth: 'контрактная: обратная совместимость, RFC 7807', patterns: [/routes?\/|controllers?\/|openapi|swagger|\.proto$|\.graphql$|events?\//i] },
  { id: 'concurrency', depth: 'глубокая: гонки, транзакции, идемпотентность submit', patterns: [/mutex|lock|concurr|queue|worker|scheduler|saga/i] },
  { id: 'errors', depth: 'стандартная: обработка отказов и частичных успехов', patterns: [/error|exception|catch/i] }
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
  console.log(ok ? `DIFF-RISK-SCAN selftest: ok (${zones.length} зон из 5 файлов)` : `DIFF-RISK-SCAN selftest: FAIL (${ids.join(',')})`);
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
    console.error(`diff-risk-scan: не удалось получить diff против «${base}»: ${e.message}`);
    console.error('Используйте: --files a.ts b.sql … или задайте --base <ref>');
    process.exit(2);
  }
}
if (files.length === 0) {
  console.log(json ? '{"zones":[],"note":"изменений не найдено"}' : 'Изменений не найдено.');
  process.exit(0);
}
const zones = classify(files);
if (json) {
  console.log(JSON.stringify({ files: files.length, zones }, null, 2));
} else {
  console.log(`Изменено файлов: ${files.length}`);
  if (zones.length === 0) console.log('Зон повышенного риска не обнаружено — ревью по общим зонам 6–7.');
  for (const z of zones) {
    console.log(`\n[${z.id}] ${z.depth}`);
    for (const f of z.files) console.log(`  - ${f}`);
  }
  console.log('\nПорядок ревью: schema → auth → payments → public-contract → concurrency → errors → остальное.');
}
