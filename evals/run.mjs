#!/usr/bin/env node
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const STOP_WORDS = new Set([
  // Russian stop words
  'для', 'или', 'без', 'под', 'при', 'что', 'как', 'мой', 'моя', 'мое',
  'меня', 'мне', 'нужно', 'сделай', 'добавь', 'настрой', 'проверь',
  'напиши', 'поправь', 'спроектируй', 'проведи', 'выполни', 'запусти', 'работы',
  // English stop words
  'the', 'and', 'for', 'with', 'from', 'into', 'that', 'this', 'your',
  'add', 'make', 'create', 'build', 'fix', 'write', 'check', 'run', 'set',
  'setup', 'use', 'using', 'when', 'need', 'needs', 'help', 'how', 'can',
  'all', 'are', 'not', 'but', 'our', 'new', 'page', 'app', 'code', 'file'
]);

function normalizeText(text) {
  return text.toLowerCase().replace(/ё/g, 'е');
}

export function parseDescription(skillMd) {
  const fmMatch = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return '';
  const fmBody = fmMatch[1];
  const blockMatch = fmBody.match(/^description:\s*(?:>-|>\+|>|\|-|\||\+)?\s*\r?\n((?:[ \t]+.+\r?\n?)+)/m);
  if (blockMatch) {
    return normalizeText(blockMatch[1].replace(/\r?\n\s+/g, ' ').trim());
  }
  const inlineMatch = fmBody.match(/^description:\s*(.+)$/m);
  if (!inlineMatch) return '';
  return normalizeText(inlineMatch[1].trim().replace(/^["']|["']$/g, ''));
}

function tokenize(text) {
  return normalizeText(text)
    .split(/[^\p{L}\p{N}_+]+/u)
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w));
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function scorePromptAgainstDescription(prompt, descText) {
  const words = tokenize(prompt);
  if (words.length === 0) return 0;
  let hits = 0;
  for (const w of words) {
    const stem = w.length >= 7 ? w.slice(0, Math.ceil(w.length * 0.68)) : (w.length >= 5 ? w.slice(0, w.length - 1) : w);
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(stem)}`, 'iu');
    if (re.test(descText)) hits++;
  }
  return hits / words.length;
}

export function runTriggerEvaluation(rootDir = ROOT) {
  const triggersPath = path.join(rootDir, 'evals/triggers.json');
  if (!existsSync(triggersPath)) {
    throw new Error('File evals/triggers.json not found');
  }

  const triggers = JSON.parse(readFileSync(triggersPath, 'utf8'));
  const allSkills = Object.keys(triggers);
  const descriptions = {};

  for (const skill of allSkills) {
    const skillFile = path.join(rootDir, 'skills', skill, 'SKILL.md');
    if (existsSync(skillFile)) {
      descriptions[skill] = parseDescription(readFileSync(skillFile, 'utf8'));
    }
  }

  let totalTests = 0;
  let passedTests = 0;
  const failures = [];

  for (const [skill, data] of Object.entries(triggers)) {
    const selfDesc = descriptions[skill];
    if (!selfDesc) {
      failures.push(`[${skill}] Missing SKILL.md or description`);
      totalTests += (data.should?.length || 0) + (data.should_not?.length || 0);
      continue;
    }

    for (const prompt of data.should || []) {
      totalTests++;
      const selfScore = scorePromptAgainstDescription(prompt, selfDesc);
      if (selfScore >= 0.25) {
        passedTests++;
      } else {
        failures.push(`[${skill}] WEAK should (${selfScore.toFixed(2)}): "${prompt}"`);
      }
    }

    for (const prompt of data.should_not || []) {
      totalTests++;
      const selfScore = scorePromptAgainstDescription(prompt, selfDesc);
      const otherScores = allSkills
        .filter(s => s !== skill && descriptions[s])
        .map(s => scorePromptAgainstDescription(prompt, descriptions[s]));
      const bestOther = otherScores.length > 0 ? Math.max(...otherScores) : 0;

      // Negative prompt passes only if selfScore stays below threshold or a specialized skill scores higher
      if (selfScore < 0.35 || bestOther > selfScore) {
        passedTests++;
      } else {
        failures.push(`[${skill}] FALSE POSITIVE should_not (self=${selfScore.toFixed(2)}, bestOther=${bestOther.toFixed(2)}): "${prompt}"`);
      }
    }
  }

  const accuracy = totalTests === 0 ? 0 : Math.round((passedTests / totalTests) * 100);
  return { totalTests, passedTests, accuracy, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  console.log('🧪 Running trigger evaluation suite and diversity checks...\n');
  const { totalTests, passedTests, accuracy, failures } = runTriggerEvaluation(ROOT);

  for (const msg of failures) {
    console.warn(`  ⚠️ ${msg}`);
  }
  console.log(`📊 Trigger accuracy: ${accuracy}% (${passedTests}/${totalTests} tests)\n`);

  const runsDir = path.join(ROOT, 'evals/out');
  const runs = [];
  if (existsSync(runsDir)) {
    for (const f of readdirSync(runsDir)) {
      if (f.endsWith('.css')) runs.push(path.join(runsDir, f));
    }
  }

  if (runs.length > 0) {
    const fonts = new Set();
    const hues = [];
    for (const f of runs) {
      const css = readFileSync(f, 'utf8');
      const font = css.match(/--font-(?:sans|heading):\s*([^,;]+)/)?.[1];
      if (font) fonts.add(font.trim().replace(/['"]/g, ''));
      const hue = css.match(/--color-primary:\s*oklch\([\d.]+\s+[\d.]+\s+([\d.]+)/)?.[1];
      if (hue) hues.push(parseFloat(hue));
    }
    console.log(`🎨 Design diversity across ${runs.length} runs:`);
    console.log(`   Unique fonts: ${fonts.size}/${runs.length}`);
    if (hues.length > 0) {
      const spread = Math.round(Math.max(...hues) - Math.min(...hues));
      console.log(`   Primary hue spread: ${spread}°`);
    }
  } else {
    console.log('ℹ️ evals/out/ is empty — design diversity measures during batch runs.');
  }

  if (accuracy < 90 || failures.length > 0) {
    console.error('\n💥 Evaluation failed: weak or false-positive triggers detected.');
    process.exit(1);
  }
  console.log('\n🎉 Trigger evaluation suite passed.');
  process.exit(0);
}
