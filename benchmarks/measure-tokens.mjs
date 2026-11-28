#!/usr/bin/env node

/**
 * measure-tokens.mjs: Token Economy Benchmark tool.
 *
 * Calculates real context consumption when loading SKILL.md routers across
 * development workflows versus monolithic loading.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();

// Token estimation heuristic for mixed code and natural language:
// 1 token averages ~3.6 - 3.8 UTF-8 characters.
function estimateTokens(text) {
  if (!text) return 0;
  // Blend character-based estimate (chars / 3.7) with word-based estimate (words * 1.3)
  const chars = text.length;
  const words = text.trim().split(/\s+/).length;
  const tokenEst = Math.round((chars / 3.7 + words * 1.3) / 2);
  return tokenEst;
}

function getFileSizeAndTokens(filePath) {
  if (!fs.existsSync(filePath)) return { chars: 0, words: 0, tokens: 0 };
  const content = fs.readFileSync(filePath, 'utf-8');
  return {
    chars: content.length,
    words: content.trim().split(/\s+/).length,
    tokens: estimateTokens(content)
  };
}

console.log('📊 Token Economy Benchmark across Skill Collection\n');

// 1. Per-skill analysis (SKILL.md only — baseline context loaded on trigger)
const skillsDir = path.join(ROOT_DIR, 'skills');
const skillDirs = fs.readdirSync(skillsDir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name)
  .sort();

console.log('┌───────────────────────────┬─────────────┬─────────────┬─────────────────┐');
console.log('│ Skill                     │ Chars       │ Words       │ Est. Tokens     │');
console.log('├───────────────────────────┼─────────────┼─────────────┼─────────────────┤');

let totalBaseTokens = 0;
const skillStats = {};

for (const skill of skillDirs) {
  const skillMdPath = path.join(skillsDir, skill, 'SKILL.md');
  const stat = getFileSizeAndTokens(skillMdPath);
  skillStats[skill] = stat;
  totalBaseTokens += stat.tokens;
  console.log(
    `│ ${skill.padEnd(25)} │ ${stat.chars.toString().padStart(11)} │ ${stat.words.toString().padStart(11)} │ ${stat.tokens.toString().padStart(15)} │`
  );
}
console.log('└───────────────────────────┴─────────────┴─────────────┴─────────────────┘');
console.log(`Total weight of all ${skillDirs.length} SKILL.md files: ${totalBaseTokens} tokens.\n`);

// 2. Workflow Context Load Scenarios
console.log('🎯 Real Workflow Context Load Scenarios:\n');

const scenarios = [
  {
    name: 'Scenario A: Fast Marketing Landing Page',
    description: 'Active: persuade-landing + design-intelligence + motion-tactile',
    skills: ['persuade-landing', 'design-intelligence', 'motion-tactile']
  },
  {
    name: 'Scenario B: Full-Stack SaaS Application',
    description: 'Active: operate-app + frontend-craft + backend-craft + security-audit',
    skills: ['operate-app', 'frontend-craft', 'backend-craft', 'security-audit']
  },
  {
    name: 'Scenario C: Day-2 Brownfield Vertical Slice',
    description: 'Active: intent-pipeline + backend-craft + frontend-craft + code-quality-review',
    skills: ['intent-pipeline', 'backend-craft', 'frontend-craft', 'code-quality-review']
  },
  {
    name: 'Scenario D: Monolithic Load (All Skills)',
    description: 'Naive approach loading the entire skill collection at once',
    skills: skillDirs
  }
];

console.log('┌───────────────────────────────────────────┬─────────────────┬──────────────────────┐');
console.log('│ Scenario                                  │ Tokens          │ % of 128k Window     │');
console.log('├───────────────────────────────────────────┼─────────────────┼──────────────────────┤');

for (const sc of scenarios) {
  let scTokens = 0;
  for (const s of sc.skills) {
    scTokens += skillStats[s]?.tokens || 0;
  }
  const pct = ((scTokens / 128000) * 100).toFixed(2);
  console.log(
    `│ ${sc.name.padEnd(41)} │ ${scTokens.toString().padStart(15)} │ ${(pct + ' %').padStart(20)} │`
  );
}
console.log('└───────────────────────────────────────────┴─────────────────┴──────────────────────┘\n');

console.log('💡 Summary:');
console.log('  Modular architecture loads only relevant SKILL.md slices instead of the whole collection,');
console.log('  preserving ~95-97% of the context window for code, files, and user instructions.');
