#!/usr/bin/env node

/**
 * Skill Forge: Skill Prompt Evaluator.
 * Reads reference prompts from evals/triggers.json for all registered skills.
 *
 * Usage:
 *   node skills/skill-forge/scripts/eval-skill.mjs <skill_name|--all>
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scorePromptAgainstDescription, parseDescription } from '../../../evals/run.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const TRIGGERS_PATH = path.join(ROOT_DIR, 'evals/triggers.json');

const targetSkill = process.argv[2];

if (!fs.existsSync(TRIGGERS_PATH)) {
  console.error('❌ File evals/triggers.json not found.');
  process.exit(1);
}

const triggers = JSON.parse(fs.readFileSync(TRIGGERS_PATH, 'utf-8'));

function loadDescriptions() {
  const map = {};
  for (const skill of Object.keys(triggers)) {
    const mdPath = path.join(SKILLS_DIR, skill, 'SKILL.md');
    if (!fs.existsSync(mdPath)) continue;
    const desc = parseDescription(fs.readFileSync(mdPath, 'utf-8'));
    if (desc) map[skill] = desc;
  }
  return map;
}

const descriptions = loadDescriptions();

function evaluateSingleSkill(skillName) {
  const description = descriptions[skillName];
  if (!description) {
    console.error(`❌ Could not parse description in ${skillName}/SKILL.md.`);
    return false;
  }

  const suite = triggers[skillName];
  if (!suite) {
    console.error(`❌ Skill "${skillName}" is not registered in evals/triggers.json.`);
    return false;
  }

  console.log(`\n🧪 Trigger evaluation for skill: ${skillName}`);
  console.log(`Description: "${description.slice(0, 120)}..."\n`);

  const should = suite.should || [];
  const shouldNot = suite.should_not || [];
  let passed = 0;
  const total = should.length + shouldNot.length;

  console.log('--- 1. Positive triggers (should match) ---');
  for (const prompt of should) {
    const score = scorePromptAgainstDescription(prompt, description);
    if (score >= 0.25) {
      console.log(`  ✅ [PASS] (${score.toFixed(2)}): "${prompt}"`);
      passed++;
    } else {
      console.warn(`  ⚠️ [WEAK] (${score.toFixed(2)}): "${prompt}"`);
    }
  }

  console.log('\n--- 2. Negative triggers (should NOT match) ---');
  for (const prompt of shouldNot) {
    const selfScore = scorePromptAgainstDescription(prompt, description);
    const otherScores = Object.entries(descriptions)
      .filter(([k]) => k !== skillName)
      .map(([, d]) => scorePromptAgainstDescription(prompt, d));
    const bestOther = otherScores.length > 0 ? Math.max(...otherScores) : 0;

    if (selfScore < 0.35 || bestOther > selfScore) {
      console.log(`  ✅ [PASS] (self=${selfScore.toFixed(2)}): "${prompt}"`);
      passed++;
    } else {
      console.error(`  ❌ [FALSE POSITIVE] (self=${selfScore.toFixed(2)}, other=${bestOther.toFixed(2)}): "${prompt}"`);
    }
  }

  const accuracy = total === 0 ? 0 : Math.round((passed / total) * 100);
  console.log(`------------------------------------------------------`);
  console.log(`Trigger accuracy [${skillName}]: ${accuracy}% (${passed}/${total})`);
  return accuracy >= 80;
}

const skillsToTest = (!targetSkill || targetSkill === '--all') ? Object.keys(triggers) : [targetSkill];
let allPassed = true;

for (const s of skillsToTest) {
  const ok = evaluateSingleSkill(s);
  if (!ok) allPassed = false;
}

console.log(`\n======================================================`);
if (allPassed) {
  console.log(`🎉 All checked skills (${skillsToTest.length}) met accuracy threshold (>=80%).`);
  process.exit(0);
} else {
  console.error('💥 One or more skills failed trigger evaluation.');
  process.exit(1);
}
