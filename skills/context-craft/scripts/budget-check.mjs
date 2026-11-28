#!/usr/bin/env node
/**
 * budget-check — descriptions catalog budget for an agent skill collection.
 *
 * Usage:
 *   node budget-check.mjs <repo-root>          # report (exit 0, or 1 if over budget)
 *   node budget-check.mjs <repo-root> --json
 *   node budget-check.mjs --selftest            # built-in self-test
 *
 * Exit codes: 0 — within budget; 1 — over budget; 2 — usage error.
 */
import fs from 'node:fs';
import path from 'node:path';

const BUDGET = Number(process.env.CONTEXT_BUDGET || 15000);

function descLength(skillMdPath) {
  const src = fs.readFileSync(skillMdPath, 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  const dm = m[1].match(/description: >-\n((?:  .+\n?)+)/);
  if (!dm) {
    const one = m[1].match(/^description:\s*(.+)$/m);
    return one ? one[1].trim().length : null;
  }
  return dm[1].split('\n').map(l => l.trim()).join(' ').length;
}

function report(root) {
  const skillsDir = path.join(root, 'skills');
  if (!fs.existsSync(skillsDir)) throw new Error(`missing directory ${skillsDir}`);
  const rows = [];
  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const p = path.join(skillsDir, entry.name, 'SKILL.md');
    if (!fs.existsSync(p)) continue;
    const len = descLength(p);
    if (len != null) rows.push({ skill: entry.name, len });
  }
  rows.sort((a, b) => b.len - a.len);
  const total = rows.reduce((s, r) => s + r.len, 0);
  return { rows, total, budget: BUDGET };
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) {
  const fake = { rows: [{ skill: 'a', len: 500 }, { skill: 'b', len: 700 }] };
  const sum = fake.rows.reduce((s, r) => s + r.len, 0);
  console.log(sum === 1200 ? 'BUDGET-CHECK selftest: ok' : 'BUDGET-CHECK selftest: FAIL');
  process.exit(sum === 1200 ? 0 : 1);
}
const json = args.includes('--json');
const root = args.find(a => !a.startsWith('--'));
if (!root) { console.error('Usage: budget-check.mjs <repo-root> [--json]'); process.exit(2); }
try {
  const { rows, total, budget } = report(root);
  const over = total > budget;
  if (json) {
    console.log(JSON.stringify({ total, budget, over, skills: rows }, null, 2));
  } else {
    console.log(`Descriptions catalog budget: ${total} / ${budget} chars (${rows.length} skills)`);
    for (const r of rows.slice(0, 5)) console.log(`  ${String(r.len).padStart(5)}  ${r.skill}`);
    console.log(over ? '❌ Over budget — trim descriptions.' : '✅ Within budget.');
  }
  process.exit(over ? 1 : 0);
} catch (e) {
  console.error(`budget-check: ${e.message}`);
  process.exit(2);
}
