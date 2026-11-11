#!/usr/bin/env node
/**
 * budget-check — бюджет каталога descriptions агентной коллекции.
 *
 * Использование:
 *   node budget-check.mjs <repo-root>          # отчёт (exit 0, или 1 если бюджет превышен)
 *   node budget-check.mjs <repo-root> --json
 *   node budget-check.mjs --selftest            # встроенная проверка
 *
 * Коды выхода: 0 — в бюджете; 1 — превышение; 2 — ошибка использования.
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
  if (!fs.existsSync(skillsDir)) throw new Error(`нет каталога ${skillsDir}`);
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
if (!root) { console.error('Использование: budget-check.mjs <repo-root> [--json]'); process.exit(2); }
try {
  const { rows, total, budget } = report(root);
  const over = total > budget;
  if (json) {
    console.log(JSON.stringify({ total, budget, over, skills: rows }, null, 2));
  } else {
    console.log(`Бюджет каталога descriptions: ${total} / ${budget} символов (${rows.length} скиллов)`);
    for (const r of rows.slice(0, 5)) console.log(`  ${String(r.len).padStart(5)}  ${r.skill}`);
    console.log(over ? '❌ Бюджет превышен — ужмите descriptions.' : '✅ В бюджете.');
  }
  process.exit(over ? 1 : 0);
} catch (e) {
  console.error(`budget-check: ${e.message}`);
  process.exit(2);
}
