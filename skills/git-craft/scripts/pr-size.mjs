#!/usr/bin/env node
/**
 * pr-size — PR size via git numstat (added/removed lines).
 *
 * Usage:
 *   node pr-size.mjs <repo-root> [--base <ref>]   # default --base: origin/main|main
 *   node pr-size.mjs <repo-root> --max 400        # threshold (default 400)
 *   node pr-size.mjs <repo-root> --strict         # exit 1 if over threshold
 *   node pr-size.mjs --selftest
 *
 * Exit codes: 0 — ok; 1 — over threshold (--strict); 2 — usage error; 3 — not git.
 */
import { execFileSync } from 'node:child_process';

function parseNumstat(text) {
  let added = 0, removed = 0, binaries = 0;
  for (const line of text.split('\n')) {
    const m = line.match(/^(\d+|-)\t(\d+|-)\t(.+)$/);
    if (!m) continue;
    if (m[1] === '-') { binaries++; continue; }
    added += Number(m[1]); removed += Number(m[2]);
  }
  return { added, removed, binaries };
}

if (process.argv.includes('--selftest')) {
  const s = parseNumstat('10\t2\tsrc/a.ts\n5\t0\tsrc/b.ts\n-\t-\timg.png\n');
  const ok = s.added === 15 && s.removed === 2 && s.binaries === 1;
  console.log(ok ? 'PR-SIZE selftest: ok' : 'PR-SIZE selftest: FAIL');
  process.exit(ok ? 0 : 1);
}
const args = process.argv.slice(2);
const badIdx = args.findIndex(a => a.startsWith('--') && !['--base','--max','--strict','--selftest'].includes(a));
const root = args.find(a => !a.startsWith('--'));
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i+1] : undefined; };
if (!root) { console.error('Usage: pr-size.mjs <repo-root> [--base ref] [--max N] [--strict]'); process.exit(2); }
const max = Number(get('--max') || 400);
const strict = args.includes('--strict');
const sh = cmd => execFileSync('git', cmd, { cwd: root, encoding: 'utf8' });
let base = get('--base');
if (!base) {
  try { sh(['rev-parse', '--verify', 'origin/main']); base = 'origin/main'; }
  catch { try { sh(['rev-parse', '--verify', 'main']); base = 'main'; } catch { console.error('pr-size: neither origin/main nor main found; pass --base'); process.exit(3); } }
}
let numstat;
try { numstat = sh(['diff', '--numstat', `${base}...HEAD`]); }
catch (e) { console.error(`pr-size: git diff failed: ${e.message}`); process.exit(3); }
const { added, removed, binaries } = parseNumstat(numstat);
const over = added > max;
console.log(`PR against ${base}: +${added} −${removed} lines, binary files: ${binaries} (threshold: ${max})`);
console.log(over ? '⚠️ Too large: split into vertical slices.' : '✅ Size is within limits.');
if (strict && over) process.exit(1);
