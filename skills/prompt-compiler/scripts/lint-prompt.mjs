#!/usr/bin/env node
/**
 * Prompt Compiler: linter for compiled battle-ready prompts.
 *
 * Checks:
 *  1. Required H2 sections of the canonical template: all 12 are present.
 *  2. Each section is non-empty (threshold by non-whitespace character count).
 *  3. No forgotten <...> placeholders outside code blocks.
 *  4. "Acceptance Criteria" section contains a measurable check (number, command, or explicit state).
 *
 * Usage:
 *   node lint-prompt.mjs <file.md> [--json] [--strict]
 *
 * Exit code: 0 — prompt ready for execution; 1 — violations found.
 */
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const asJson = args.includes('--json');

if (!file || !existsSync(file)) {
  console.error('Usage: node lint-prompt.mjs <file.md> [--json] [--strict]');
  process.exit(2);
}

const raw = readFileSync(file, 'utf8');
const lines = raw.split(/\r?\n/);

// H2 section boundaries
const sections = [];
let current = null;
for (const line of lines) {
  if (/^##\s+/.test(line)) {
    if (current) sections.push(current);
    current = { heading: line.replace(/^##\s+/, '').trim(), body: [] };
  } else if (current) {
    current.body.push(line);
  }
}
if (current) sections.push(current);

const byKeyword = (keyword) =>
  sections.find((s) => s.heading.toLowerCase().includes(keyword.toLowerCase()));

const plain = (text) => text.replace(/\s+/g, '').length;

const REQUIRED = [
  { keyword: 'Executor Role', min: 10 },
  { keyword: 'Project Context', min: 20 },
  { keyword: 'Goal', min: 10 },
  { keyword: 'Audience', min: 10 },
  { keyword: 'Scope', min: 20 },
  { keyword: 'Requirements', min: 20 },
  { keyword: 'Constraints', min: 20 },
  { keyword: 'Assumptions', min: 2 },
  { keyword: 'Acceptance Criteria', min: 20 },
  { keyword: 'Output Format', min: 10 },
  { keyword: 'How to Verify', min: 20 },
  { keyword: 'Agent Prohibitions', min: 10 }
];

const problems = [];
for (const req of REQUIRED) {
  const section = byKeyword(req.keyword);
  if (!section) {
    problems.push(`Missing section "${req.keyword}"`);
    continue;
  }
  if (plain(section.body.join('\n')) < req.min) {
    problems.push(`Section "${section.heading}" is nearly empty (need at least ${req.min} non-whitespace chars)`);
  }
}

// Leftover <...> placeholders outside code blocks
const withoutFences = (() => {
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    out.push(inFence ? '' : line);
  }
  return out;
})();
const placeholderRe = /<[A-Za-z0-9_][^>\n]{1,80}>/g;
for (const line of withoutFences) {
  const found = line.match(placeholderRe);
  if (found) problems.push(`Forgotten placeholder ${found.join(', ')}: "${line.trim().slice(0, 80)}"`);
}

// Acceptance Criteria must be measurable
const criteria = byKeyword('Acceptance Criteria');
if (criteria) {
  const body = criteria.body.join('\n');
  const measurable = /\d|`[^`]+`|exit|0 errors|LCP|CLS|contrast|state/i.test(body);
  if (!measurable) {
    problems.push('Acceptance Criteria contain no measurable checks (numbers, commands, or explicit states)');
  }
}

const report = { file, sectionsFound: sections.length, problems, ready: problems.length === 0 };

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`🔎 Prompt Compiler: battle-ready prompt linter — ${file}\n`);
  if (problems.length === 0) {
    console.log('✅ Prompt ready for execution: all 12 sections present, none empty, measurable criteria found.');
  } else {
    for (const p of problems) console.error(`❌ ${p}`);
    console.error(`\nTotal: ${problems.length} violations. Prompt is not ready for handoff.`);
  }
}
process.exit(problems.length === 0 ? 0 : 1);
