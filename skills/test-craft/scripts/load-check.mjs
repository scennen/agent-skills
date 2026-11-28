#!/usr/bin/env node
/**
 * Test Craft: zero-dep load probe (smoke-level).
 *
 * Purpose: rough estimate of latency and error rate BEFORE a real test.
 * This is NOT k6/wrk and does not replace a full load suite
 * (references/06-load-and-performance.md).
 *
 * Usage:
 *   node load-check.mjs <url> [-c N] [-n N] [--timeout-ms N] [--max-error-rate F] [--max-p95-ms N] [--allow-prod] [--json] [--selftest]
 *
 * Safety (R2): runs against hosts NOT in localhost/.local/.test/.internal
 * and not containing 'staging'/'stage' are rejected with code 2 unless --allow-prod is passed.
 * Load on third-party prod requires written owner consent.
 * Exit codes: 0 — thresholds ok; 1 — threshold violated; 2 — rejected/launch error.
 */
import { createServer } from 'node:http';
import { performance } from 'node:perf_hooks';

const args = process.argv.slice(2);
const getFlag = (name, def) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const hasFlag = (name) => args.includes(name);

if (hasFlag('--selftest')) {
  const server = createServer((req, res) => setImmediate(() => { res.statusCode = 200; res.end('ok'); }));
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    runProbe(`http://127.0.0.1:${port}/`, { concurrency: 8, requests: 120, timeoutMs: 3000, allowProd: true })
      .then((result) => {
        server.close();
        console.log(`SELFTEST ok: RPS ${result.rps.toFixed(1)}, p95 ${result.p95.toFixed(1)} ms, errors ${result.errors}`);
        process.exit(0);
      })
      .catch((error) => { server.close(); console.error(`SELFTEST failed: ${error.message}`); process.exit(2); });
  });
} else {

const urlArg = args.find((a) => !a.startsWith('-') && /^https?:\/\//.test(a));
if (!urlArg) {
  console.error('Usage: node load-check.mjs <url> [-c N] [-n N] [--timeout-ms N] [--max-error-rate F] [--max-p95-ms N] [--allow-prod] [--json]');
  process.exit(2);
}

const url = new URL(urlArg);
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(url.hostname) ||
  /\.(local|test|internal)$/.test(url.hostname) || /stag(e|ing)/i.test(url.hostname);
if (!isLocal && !hasFlag('--allow-prod')) {
  console.error(`⛔ Run against external host "${url.hostname}" rejected.`);
  console.error('   Load on prod requires written owner consent. For staging/local use their hosts, or pass --allow-prod deliberately.');
  process.exit(2);
}

const options = {
  concurrency: Math.max(1, parseInt(getFlag('-c', '10'), 10) || 10),
  requests: Math.max(1, parseInt(getFlag('-n', '200'), 10) || 200),
  timeoutMs: Math.max(100, parseInt(getFlag('--timeout-ms', '10000'), 10) || 10000),
  maxErrorRate: parseFloat(getFlag('--max-error-rate', '0.05')) || 0.05,
  maxP95: parseFloat(getFlag('--max-p95-ms', '2000')) || 2000,
  allowProd: true
};

runProbe(urlArg, options).then((result) => {
  if (hasFlag('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('📉 Test Craft: load probe (smoke)\n');
    console.log(`URL: ${urlArg}`);
    console.log(`Requests: ${result.total} (c=${options.concurrency}) · wall: ${result.wallMs.toFixed(0)} ms`);
    console.log(`RPS: ${result.rps.toFixed(1)} · ok: ${result.success} · errors: ${result.errors} (${(result.errorRate * 100).toFixed(1)}%)`);
    console.log(`Latency, ms: p50 ${result.p50.toFixed(1)} · p95 ${result.p95.toFixed(1)} · p99 ${result.p99.toFixed(1)} · max ${result.max.toFixed(1)}`);
    console.log(`Statuses: ${Object.entries(result.statusCounts).map(([s, n]) => `${s}:${n}`).join(' ') || '—'}`);
    console.log(result.ok
      ? '\n✅ Thresholds ok (smoke). Full profile: references/06-load-and-performance.md.'
      : '\n⛔ Thresholds violated: resolve errors/latency before release.');
  }
  process.exit(result.ok ? 0 : 1);
}).catch((error) => {
  console.error(`❌ Run error: ${error.message}`);
  process.exit(2);
});

}

async function runProbe(target, opts) {
  const latencies = [];
  const statusCounts = {};
  let success = 0;
  let errors = 0;
  const perWorker = Math.floor(opts.requests / opts.concurrency);
  const remainder = opts.requests % opts.concurrency;
  const started = performance.now();

  async function worker(id) {
    const count = perWorker + (id === 0 ? remainder : 0);
    for (let i = 0; i < count; i++) {
      const t0 = performance.now();
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
        const response = await fetch(target, { signal: controller.signal });
        clearTimeout(timer);
        await response.arrayBuffer();
        latencies.push(performance.now() - t0);
        statusCounts[String(response.status)] = (statusCounts[String(response.status)] ?? 0) + 1;
        if (response.status < 400) success++; else errors++;
      } catch {
        latencies.push(opts.timeoutMs);
        errors++;
        statusCounts['ERR'] = (statusCounts['ERR'] ?? 0) + 1;
      }
    }
  }

  await Promise.all(Array.from({ length: opts.concurrency }, (_, i) => worker(i)));
  const wallMs = performance.now() - started;
  latencies.sort((a, b) => a - b);
  const pct = (p) => latencies.length ? latencies[Math.min(latencies.length - 1, Math.ceil((p / 100) * latencies.length) - 1)] : 0;
  const total = success + errors;
  const errorRate = total ? errors / total : 1;
  const result = {
    url: target,
    total,
    success,
    errors,
    errorRate: Number(errorRate.toFixed(4)),
    wallMs: Number(wallMs.toFixed(1)),
    rps: total / (wallMs / 1000 || 1),
    p50: pct(50), p95: pct(95), p99: pct(99), max: latencies.length ? latencies[latencies.length - 1] : 0,
    statusCounts,
    ok: errorRate <= opts.maxErrorRate && pct(95) <= opts.maxP95
  };
  return result;
}
