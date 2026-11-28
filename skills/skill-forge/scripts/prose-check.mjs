#!/usr/bin/env node

/**
 * Skill Forge: ASD-STE100 UI & Documentation Prose Linter (Node.js ESM).
 *
 * Enforces:
 *   1. Sentence length limit (target <= 20 words, warning/error above 22).
 *   2. Banned AI-slop clichés across English and Russian text.
 *
 * Usage:
 *   node skills/skill-forge/scripts/prose-check.mjs <file_or_dir> [--strict]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);

export const BANNED_PATTERNS = [
  { regex: /(?<![\p{L}\p{N}_])революцион(?:н(?:ый|ая|ое|ые|ого|ому|ым|ом|ых|ыми)|изиру(?:ю|ешь|ет|ем|ете|ют|й|йте))(?![\p{L}\p{N}_])/iu, name: '"революционный / революционизировать"' },
  { regex: /в\s+современном\s+мире/iu, name: '"в современном мире"' },
  { regex: /(?<![\p{L}\p{N}_])бесшовн(?:ый|ая|ое|ые|ого|ым|о)(?![\p{L}\p{N}_])/iu, name: '"бесшовный / бесшовно"' },
  { regex: /(?<![\p{L}\p{N}_])инновационн(?:ый|ая|ое|ые|ого|ым|о)(?![\p{L}\p{N}_])/iu, name: '"инновационный"' },
  { regex: /(?<![\p{L}\p{N}_])трансформиру(?:й|йте|ет|ем|ют)(?![\p{L}\p{N}_])/iu, name: '"трансформируйте"' },
  { regex: /(?<![\p{L}\p{N}_])ультрасовременн(?:ый|ая|ое|ые|ого|ым|о)(?![\p{L}\p{N}_])/iu, name: '"ультрасовременный"' },
  { regex: /\brevolutionize\b/i, name: '"revolutionize"' },
  { regex: /in\s+today'?s\s+world/i, name: '"in today\'s world"' },
  { regex: /\bseamlessly?\b/i, name: '"seamless / seamlessly"' },
  { regex: /\bgame-changer\b/i, name: '"game-changer"' },
  { regex: /\bcutting-edge\b/i, name: '"cutting-edge"' },
  { regex: /\bparadigm\s+shift\b/i, name: '"paradigm shift"' }
];

function collectTextFiles(target) {
  const out = [];
  if (fs.statSync(target).isDirectory()) {
    const entries = fs.readdirSync(target, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.') || entry.name === 'data') continue;
      const full = path.join(target, entry.name);
      if (entry.isDirectory()) out.push(...collectTextFiles(full));
      else if (/\.(md|html|tsx|jsx|vue)$/i.test(entry.name)) out.push(full);
    }
  } else if (/\.(md|html|tsx|jsx|vue)$/i.test(target)) {
    out.push(target);
  }
  return out;
}

function cleanMarkdown(content) {
  // Strip YAML frontmatter --- ... ---
  let clean = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  // Strip fenced code blocks ```...```
  clean = clean.replace(/```[\s\S]*?```/g, '');
  // Strip inline code `...`
  clean = clean.replace(/`[^`\n]+`/g, '');
  // Strip Markdown headings (# ...) so they don't merge into paragraphs
  clean = clean.replace(/^[ \t]*#{1,6}\s+.*$/gm, '\n');
  // Strip Markdown table rows
  clean = clean.replace(/^[ \t]*\|.*$/gm, '\n');
  // Strip images ![alt](url) and unwrap links [text](url) -> text
  clean = clean.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
  clean = clean.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Strip HTML tags
  clean = clean.replace(/<[^>]+>/g, ' ');
  return clean;
}

export function lintProseContent(raw, filePath = 'input.md') {
  const findings = [];
  const lines = raw.split(/\r?\n/);

  // 1. Scan for banned AI-slop patterns
  let inFence = false;
  let inAntiExampleTable = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence || line.trim().startsWith('http')) continue;

    const trimmed = line.trim();
    if (trimmed.startsWith('|')) {
      if (/(?:Было|Запрещенный|Плохо|Штамп|Before|Bad|Forbidden|Slop|Avoid)/i.test(trimmed)) {
        inAntiExampleTable = true;
      }
    } else {
      inAntiExampleTable = false;
    }

    if (/\b(?:Bad|Instead|Stop[- ]?words|Anti-slop|Watch for)\b|Плохо|Вместо этого|Стоп-слова|штамп/i.test(line)) continue;

    // Strip inline code, <del> anti-examples, and the "Before/Bad" first column of comparison tables
    let lineToCheck = line
      .replace(/`[^`\n]*`/g, ' ')
      .replace(/<del\b[^>]*>[\s\S]*?<\/del>/gi, ' ');
    if (inAntiExampleTable && trimmed.startsWith('|')) {
      lineToCheck = lineToCheck.replace(/^\|[^|]*\|/, '|');
    }

    for (const b of BANNED_PATTERNS) {
      if (b.regex.test(lineToCheck)) {
        findings.push({
          file: filePath,
          line: i + 1,
          kind: 'slop',
          message: `Banned AI-slop phrase detected: ${b.name}`
        });
      }
    }
  }

  // 2. Enforce ASD-STE100 sentence length limit for .md files
  if (filePath.endsWith('.md')) {
    const clean = cleanMarkdown(raw);
    const sentences = clean.split(/(?<=[.!?][*_"'»)\]]*)\s+|\n\s*\n+|\n(?=\s*[-*•]\s)/);
    for (const s of sentences) {
      const trimmed = s.trim();
      if (!trimmed || trimmed.length < 15) continue;
      if (/^[-*>]\s/.test(trimmed) || trimmed.includes('$$')) continue;

      const words = trimmed.split(/\s+/).filter(w => w.length > 0 && !/^[-*0-9.:—]+$/.test(w));
      if (words.length > 22) {
        const preview = words.slice(0, 8).join(' ') + '...';
        let lineNum = 1;
        const firstFew = words.slice(0, 4).join(' ');
        for (let l = 0; l < lines.length; l++) {
          if (lines[l].includes(firstFew)) { lineNum = l + 1; break; }
        }
        findings.push({
          file: filePath,
          line: lineNum,
          kind: 'length',
          message: `Long sentence (${words.length} words, limit <= 20): "${preview}"`
        });
      }
    }
  }

  return findings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const argPath = args.find(a => !a.startsWith('--'));

  if (!argPath) {
    console.log(`
Usage:
  node prose-check.mjs <file_or_directory> [--strict]

Examples:
  node prose-check.mjs AGENTS.md
  node prose-check.mjs skills/backend-craft --strict
`);
    process.exit(0);
  }

  const target = path.resolve(argPath);
  if (!fs.existsSync(target)) {
    console.error(`❌ Path not found: ${target}`);
    process.exit(1);
  }

  const files = collectTextFiles(target);
  console.log(`\n📖 Prose Linter (ASD-STE100 & Anti-Slop${strict ? ', STRICT' : ''}): ${files.length} file(s)`);

  let errors = 0;
  let warnings = 0;

  for (const f of files) {
    const findings = lintProseContent(fs.readFileSync(f, 'utf-8'), f);
    for (const item of findings) {
      if (strict) {
        console.error(`  ❌ [${path.basename(item.file)}:${item.line}] ${item.message}`);
        errors++;
      } else {
        console.warn(`  ⚠️ [${path.basename(item.file)}:${item.line}] ${item.message}`);
        warnings++;
      }
    }
  }

  console.log('\n======================================================');
  if (errors === 0) {
    console.log(`🎉 Prose passes standards: 0 errors, ${warnings} warning(s).`);
    process.exit(0);
  } else {
    console.error(`💥 Prose violations: ${errors} error(s), ${warnings} warning(s).`);
    process.exit(1);
  }
}
