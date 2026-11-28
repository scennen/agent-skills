import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { parseCSV } from '../../skills/skill-forge/scripts/lib/csv.mjs';
import { ratio, adjustLightnessForContrast } from '../contrast.mjs';
import { runTriggerEvaluation, scorePromptAgainstDescription } from '../../evals/run.mjs';
import { analyzeStaticGeometry } from '../../skills/skill-forge/scripts/live-dom-audit.mjs';
import { lintProseContent } from '../../skills/skill-forge/scripts/prose-check.mjs';
import { createOrder, verifyWebhookSignature, testClientPriceTamperingPrevention } from '../../skills/backend-craft/templates/order-payment-flow.ts';
import { createPresignedUploadUrl, detectFileTypeByMagicBytes, confirmFileUpload } from '../../skills/backend-craft/templates/presigned-file-upload.ts';
import { OutboxDispatcher } from '../../skills/backend-craft/templates/transactional-outbox.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function runNode(scriptRel, args = [], cwd = ROOT) {
  return spawnSync(process.execPath, [path.resolve(ROOT, scriptRel), ...args], {
    cwd,
    encoding: 'utf8'
  });
}

test('csv.mjs: RFC4180 parses quotes, commas, and internal line breaks', () => {
  const csv = 'Name,Note\n"Alpha, Co","Line 1\nLine ""2"""\n';
  const { headers, rows } = parseCSV(csv);
  assert.deepEqual(headers, ['Name', 'Note']);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].Name, 'Alpha, Co');
  assert.equal(rows[0].Note, 'Line 1\nLine "2"');
});

test('contrast.mjs: computes OKLCH contrast and adjusts lightness to >= 4.5', () => {
  const black = { L: 0.14, C: 0.02, h: 250 };
  const white = { L: 0.99, C: 0.002, h: 250 };
  assert.ok(ratio(black, white) > 15);

  const lowContrastFg = { L: 0.3, C: 0.05, h: 250 };
  const darkBg = { L: 0.15, C: 0.02, h: 250 };
  assert.ok(ratio(lowContrastFg, darkBg) < 4.5);
  const fixed = adjustLightnessForContrast(lowContrastFg, darkBg, 4.5, 6);
  assert.ok(ratio(fixed, darkBg) >= 4.5);
});

test('evals/run.mjs: evaluates triggers accurately and catches false positives on should_not', () => {
  const res = runTriggerEvaluation(ROOT);
  assert.equal(res.totalTests, 178);
  assert.equal(res.accuracy, 100);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-fp-'));
  try {
    fs.mkdirSync(path.join(tmp, 'evals'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'skills/demo'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'skills/demo/SKILL.md'), '---\nname: demo\nversion: 1.0.0\ndescription: >-\n  Оптимизация SQL транзакций и блокировок.\n---\n# Demo\n');
    fs.writeFileSync(path.join(tmp, 'evals/triggers.json'), JSON.stringify({
      demo: {
        should: ['оптимизация sql транзакций'],
        should_not: ['оптимизация sql транзакций']
      }
    }));
    const fakeEval = runTriggerEvaluation(tmp);
    assert.equal(fakeEval.passedTests, 1);
    assert.equal(fakeEval.failures.length, 1);
    assert.match(fakeEval.failures[0], /FALSE POSITIVE/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  assert.equal(scorePromptAgainstDescription('прошивка микроконтроллера', 'веб дизайн и доступность'), 0);
});

test('search.mjs: --lang ru filters Subsets, --tokens outputs OKLCH, --schema generates valid SQL', () => {
  const fontRes = runNode('skills/design-intelligence/scripts/search.mjs', ['Alegreya', '--domain', 'font', '--lang', 'ru']);
  assert.equal(fontRes.status, 0);
  assert.match(fontRes.stdout, /Family:\s*Alegreya/);

  const allFont = runNode('skills/design-intelligence/scripts/search.mjs', ['Plus Jakarta Sans', '--domain', 'font']);
  assert.equal(allFont.status, 0);
  assert.match(allFont.stdout, /Family:\s*Plus Jakarta Sans/);

  const nonCyrFont = runNode('skills/design-intelligence/scripts/search.mjs', ['Plus Jakarta Sans', '--domain', 'font', '--lang', 'ru']);
  assert.equal(nonCyrFont.status, 0);
  assert.doesNotMatch(nonCyrFont.stdout, /Family:\s*Plus Jakarta Sans/);

  const tokensRes = runNode('skills/design-intelligence/scripts/search.mjs', ['fintech dashboard', '--tokens']);
  assert.equal(tokensRes.status, 0);
  assert.match(tokensRes.stdout, /--color-primary:\s*oklch\(/);
  assert.match(tokensRes.stdout, /@supports not \(color: oklch\(0 0 0\)\)/);

  const schemaRes = runNode('skills/backend-craft/scripts/search.mjs', ['billing', '--schema']);
  assert.equal(schemaRes.status, 0);
  assert.match(schemaRes.stdout, /WITH CHECK \(false\); --/);

  const antiRes = runNode('skills/backend-craft/scripts/search.mjs', ['OFFSET', '--domain', 'antipatterns']);
  assert.equal(antiRes.status, 0);
  assert.match(antiRes.stdout, /BE-001/);
});

test('live-dom-audit.mjs: enforces GEOM-03 and GEOM-04 against HTML data', () => {
  const dashHtml = fs.readFileSync(path.join(ROOT, 'skills/web-ultimate-builder/examples/saas-dashboard.html'), 'utf8');
  const okRes = analyzeStaticGeometry(dashHtml, 375);
  assert.equal(okRes.issues.filter(i => i.level === 'error').length, 0);
  assert.ok(okRes.passes.some(p => p.rule === 'GEOM-04' && p.detail.includes('1')));

  const brokenHtml = `
    <div class="rounded-sm p-4"><div class="rounded-2xl">Bad</div></div>
    <div class="text-2xl font-bold">$999,999</div>
    <table><tbody>
      <tr><td class="tabular-nums">100.00</td></tr>
      <tr><td class="tabular-nums">200.00</td></tr>
    </tbody></table>
  `;
  const badRes = analyzeStaticGeometry(brokenHtml, 375);
  assert.ok(badRes.issues.some(i => i.rule === 'GEOM-03' && i.level === 'error'));
  assert.ok(badRes.issues.some(i => i.rule === 'GEOM-04' && i.level === 'error'));
});

test('prose-check.mjs: catches AI-slop phrases, long sentences, and ignores headings', () => {
  const goodMd = '# Heading containing many long descriptive words to verify splitting\n\nShort and clear sentence.\n';
  assert.equal(lintProseContent(goodMd, 'doc.md').length, 0);

  const badMd = 'We revolutionize the entire team workflow by intentionally writing an overly verbose and bloated twenty-six word sentence to verify our strict automated linter.\n';
  const findings = lintProseContent(badMd, 'doc.md');
  assert.ok(findings.some(f => f.kind === 'slop'));
  assert.ok(findings.some(f => f.kind === 'length'));
});

test('gate.mjs: passes example-feature stages and rejects unapproved briefs', () => {
  for (const stage of ['1', '3', '4', '5', '6']) {
    const res = runNode('skills/intent-pipeline/scripts/gate.mjs', ['example-feature', stage]);
    assert.equal(res.status, 0, `Expected exit 0 for stage ${stage}: ${res.stderr}`);
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-test-'));
  try {
    fs.writeFileSync(path.join(tmp, 'BRIEF.md'), '---\nstatus: draft\n---\n# Draft Brief\n');
    const bad = runNode('skills/intent-pipeline/scripts/gate.mjs', ['1', tmp]);
    assert.equal(bad.status, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('backend-check.mjs: passes clean templates and catches per-table RLS and SQLi violations', () => {
  const ok = runNode('skills/backend-craft/scripts/backend-check.mjs', ['skills/backend-craft/templates']);
  assert.equal(ok.status, 0);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'be-check-'));
  try {
    fs.writeFileSync(path.join(tmp, 'bad.sql'), 'CREATE TABLE orgs (id uuid);\nALTER TABLE orgs ENABLE ROW LEVEL SECURITY;\nCREATE TABLE payments (id uuid, price FLOAT);\nSELECT * FROM payments OFFSET 50;\n');
    fs.writeFileSync(path.join(tmp, 'route.ts'), 'export async function POST(req) { const id = req.id; await db.query(`SELECT * FROM payments WHERE id = ${id}`); try { return 1; } catch {} }\n');
    const bad = runNode('skills/backend-craft/scripts/backend-check.mjs', [tmp]);
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /\[SQL-RLS\].*payments/);
    assert.match(bad.stderr, /SQL-MONEY/);
    assert.match(bad.stderr, /SQL-PERF/);
    assert.match(bad.stderr, /SQL-INJECTION/);
    assert.match(bad.stderr, /API-ZOD/);
    assert.match(bad.stderr, /API-RESILIENCE/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('backend-craft templates: order-payment-flow, outbox, and presigned upload pass', async () => {
  const tamperOk = await testClientPriceTamperingPrevention();
  assert.equal(tamperOk, true);

  // Verify integer quantity validation and ascending product lock ordering
  const seenSql = [];
  const db = {
    async query(sql, params) {
      const normSql = sql.replace(/\s+/g, ' ');
      seenSql.push({ sql: normSql, params });
      if (normSql.includes('INSERT INTO idempotency_keys')) return { rows: [{ key: params[0] }] };
      if (normSql.includes('SELECT id, price_cents, stock FROM products')) {
        return {
          rows: [
            { id: 'prod_a', price_cents: 1000, stock: 5 },
            { id: 'prod_b', price_cents: 2000, stock: 5 }
          ]
        };
      }
      return { rows: [] };
    }
  };
  const badQty = await createOrder(db, {
    idempotencyKey: 'k1',
    userId: 'u1',
    items: [{ productId: 'prod_a', quantity: 1.5 }]
  });
  assert.equal(badQty.status, 422);

  const goodOrder = await createOrder(db, {
    idempotencyKey: 'k2',
    userId: 'u1',
    items: [
      { productId: 'prod_b', quantity: 1 },
      { productId: 'prod_a', quantity: 2 }
    ]
  });
  assert.equal(goodOrder.totalAmountCents, 4000);
  const lockCall = seenSql.find(c => c.sql.includes('ORDER BY id ASC'));
  assert.deepEqual(lockCall.params[0], ['prod_a', 'prod_b']);

  // Verify HMAC webhook signature
  const secret = 'whsec_test_secret';
  const payload = JSON.stringify({ id: 'evt_1' });
  const ts = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${payload}`).digest('hex');
  assert.equal(verifyWebhookSignature(payload, `t=${ts},v1=${sig}`, secret), true);
  assert.equal(verifyWebhookSignature(payload, `t=${ts},v1=${'0'.repeat(64)}`, secret), false);

  // Verify OutboxDispatcher retry_count increment and out-of-transaction publishing
  const outboxQueries = [];
  const outboxDb = {
    async query(sql, params) {
      outboxQueries.push({ sql, params });
      if (sql.includes('FOR UPDATE SKIP LOCKED')) {
        return {
          rows: [{
            id: 'evt-1',
            aggregate_type: 'subscription',
            aggregate_id: 'sub_1',
            event_type: 'subscription.created',
            payload: '{"subscriptionId":"sub_1"}',
            retry_count: 1
          }]
        };
      }
      return { rows: [] };
    }
  };
  const failingBroker = {
    async publish() {
      throw new Error('Broker down');
    }
  };
  const dispatcher = new OutboxDispatcher(outboxDb, failingBroker, 5, 10);
  const processed = await dispatcher.processBatch();
  assert.equal(processed, 1);
  const retryUpdate = outboxQueries.find(q => q.sql.includes('next_retry_at = NOW()'));
  assert.equal(retryUpdate.params[0], 'pending');
  assert.equal(retryUpdate.params[1], 2);
  assert.ok(Number.isFinite(retryUpdate.params[2]));

  // Verify Presigned Upload helpers
  const upload = await createPresignedUploadUrl({
    fileName: '../../evil.html',
    fileSizeBytes: 2048,
    mimeType: 'image/png',
    userId: 'user_42'
  });
  assert.match(upload.fileKey, /^uploads\/user_42\/[0-9a-f-]+\.png$/);
  const pngBuf = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0]);
  assert.equal(detectFileTypeByMagicBytes(pngBuf), 'image/png');
  assert.equal((await confirmFileUpload(pngBuf, 'image/jpeg')).success, false);
});

test('assets.mjs and verify-browser.mjs: fail closed on errors or missing dependencies', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-check-'));
  try {
    fs.mkdirSync(path.join(tmp, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'assets/manifest.json'), JSON.stringify({
      hero: { alt: 'Hero', license: '' }
    }));
    const assetFail = runNode('skills/asset-pipeline/scripts/assets.mjs', ['--check'], tmp);
    assert.equal(assetFail.status, 1);

    const browserFail = runNode('skills/web-ultimate-builder/scripts/verify-browser/verify-browser.mjs', [], tmp);
    assert.equal(browserFail.status, 1);
    const rep = JSON.parse(fs.readFileSync(path.join(tmp, '.verify/report.json'), 'utf8'));
    assert.equal(rep[0].rule, 'browser-audit-skipped');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('security-audit check.mjs: detects modern cloud secrets including AWS keys', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-check-'));
  try {
    const fakeAwsKey = ['AKIA', '1234567890ABCDEF'].join('');
    fs.writeFileSync(path.join(tmp, 'leak.ts'), `export const k = "${fakeAwsKey}";\n`);
    const res = runNode('skills/security-audit/scripts/check.mjs', [tmp]);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /SEC-01/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
