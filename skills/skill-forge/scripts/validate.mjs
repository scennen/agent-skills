#!/usr/bin/env node

/**
 * agent-skills: deep collection validator.
 *
 * Checks:
 *  1. Each skill has SKILL.md with valid frontmatter (name, version, description).
 *  2. Frontmatter name matches the skill directory name.
 *  3. Each skill has a populated README.md.
 *  4. All CSV files in data/ parse under RFC4180 (headers, field counts, non-empty).
 *  5. All scripts/search.mjs copies are byte-identical to the canonical helper.
 *  6. Local links in SKILL.md, README.md, and references/*.md resolve to existing files.
 *  7. Scans for placeholder stubs: TODO, FIXME, lorem ipsum, Item 1.
 *  8. Checks trigger overlap (Jaccard similarity) and shared file parity.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'skill-forge/scripts/lib/search.mjs');

let errors = 0;
let warnings = 0;

function fail(skill, message) {
  console.error(`  ❌ [${skill}] ${message}`);
  errors++;
}

function warn(skill, message) {
  console.warn(`  ⚠️ [${skill}] ${message}`);
  warnings++;
}

function ok(skill, message) {
  console.log(`  ✅ [${skill}] ${message}`);
}

/**
 * Parses YAML frontmatter (--- ... ---) into a flat key-value object.
 * Supports single-line values and multi-line block scalars (>- , |).
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;

  const frontmatter = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let buffer = [];

  for (const line of lines) {
    const block = line.match(/^(\s+)(>-|\||>|-)\s*$/);
    if (block && currentKey) {
      buffer = [];
      continue;
    }
    const folded = line.match(/^(\s+)(.+)$/);
    if (currentKey && folded) {
      buffer.push(folded[2].trim());
      continue;
    }
    const pair = line.match(/^([a-zA-Z-]+):\s*(.*)$/);
    if (pair) {
      if (currentKey) frontmatter[currentKey] = buffer.join(' ').trim();
      currentKey = pair[1];
      const rawVal = pair[2].trim();
      if (!rawVal || /^(?:>-|>\+|>|\|-|\||\+)$/.test(rawVal)) {
        buffer = [];
      } else {
        buffer = [rawVal.replace(/^["']|["']$/g, '')];
      }
    }
  }
  if (currentKey) frontmatter[currentKey] = buffer.join(' ').trim();

  return frontmatter;
}

/** Collects relative local file links from Markdown outside code blocks. */
function extractLocalLinks(content, baseDir) {
  const cleanText = stripMarkdownSpans(content).join('\n');
  const links = [];
  const invalidAbsolute = [];
  const regex = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(cleanText)) !== null) {
    const target = match[1].trim();
    if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('#')) continue;
    if (/^(?:file:\/\/|[a-zA-Z]:[\\/])/i.test(target)) {
      invalidAbsolute.push(target);
      continue;
    }
    const clean = target.split('#')[0].split('?')[0];
    if (clean && !clean.startsWith('/')) links.push(path.resolve(baseDir, clean));
  }
  return { links, invalidAbsolute };
}

/**
 * Policy files that intentionally quote stub markers as rule documentation.
 * Skipping prevents false-positive stub alerts on rule text.
 */
const MD_QUOTERS = new Set([
  'AGENTS.md',
  'skills/skill-forge/SKILL.md',
  'skills/frontend-craft/SKILL.md'
]);

/** Strips fenced code blocks and inline code spans before scanning Markdown. */
function stripMarkdownSpans(content) {
  const lines = [];
  let inFence = false;
  for (const line of content.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      lines.push('');
      continue;
    }
    lines.push(inFence ? '' : line.replace(/`[^`\n]*`/g, ' '));
  }
  return lines;
}

const STUB_PATTERNS = [
  { re: /\bTODO\b/, label: 'TODO' },
  { re: /\bFIXME\b/, label: 'FIXME' },
  { re: /\bXXX\b/, label: 'XXX' },
  { re: /lorem ipsum/i, label: 'lorem ipsum' },
  { re: /\bItem 1\b/, label: 'fake placeholder "Item 1"' }
];

function jaccardSimilarity(strA, strB) {
  const tokenize = (s) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}_-]+/u).filter(w => w.length > 3));
  const setA = tokenize(strA);
  const setB = tokenize(strB);
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

function findStubs(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!['.mjs', '.js', '.html', '.css', '.json', '.yml', '.yaml', '.md'].includes(ext)) return [];
  const rel = path.relative(ROOT_DIR, filePath).split(path.sep).join('/');
  if (MD_QUOTERS.has(path.basename(filePath)) || MD_QUOTERS.has(rel)) return [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = ext === '.md' ? stripMarkdownSpans(content) : content.split(/\r?\n/);
  const found = [];
  lines.forEach((line, index) => {
    for (const pattern of STUB_PATTERNS) {
      if (pattern.re.test(line)) {
        found.push(`line ${index + 1}: ${pattern.label}`);
      }
    }
  });
  return found;
}

function main() {
  console.log('🛠️  Skill Forge: skill collection validation\n');
  console.log(`Root directory: ${ROOT_DIR}\n`);

  if (!fs.existsSync(CANONICAL_SEARCH)) {
    fail('collection', 'Canonical search helper not found: skills/skill-forge/scripts/lib/search.mjs');
  }

  const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();

  if (skillDirs.length === 0) {
    fail('collection', 'No skill directories found in skills/.');
    process.exit(1);
  }
  console.log(`Found skills: ${skillDirs.length} (${skillDirs.join(', ')})\n`);

  const csvCopies = new Map();
  const skillDescriptions = new Map();

  for (const skill of skillDirs) {
    const dir = path.join(SKILLS_DIR, skill);
    console.log(`\n📦 ${skill}/`);

    // --- 1. SKILL.md and frontmatter ---
    const skillMdPath = path.join(dir, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) {
      fail(skill, 'Missing SKILL.md manifest file.');
      continue;
    }
    const skillMd = fs.readFileSync(skillMdPath, 'utf-8');
    const fm = parseFrontmatter(skillMd);
    if (!fm) {
      fail(skill, 'SKILL.md is missing a frontmatter block (--- ... ---).');
    } else {
      if (!fm.name) fail(skill, 'frontmatter: missing name field.');
      else if (fm.name !== skill) fail(skill, `frontmatter name="${fm.name}" does not match directory "${skill}".`);
      else ok(skill, `frontmatter: name="${fm.name}"`);

      if (!fm.version) fail(skill, 'frontmatter: missing version field.');
      else if (!/^\d+\.\d+\.\d+$/.test(fm.version)) fail(skill, `frontmatter: version "${fm.version}" is not valid MAJOR.MINOR.PATCH.`);
      else ok(skill, `frontmatter: version ${fm.version}`);

      if (!fm.description || fm.description.length < 40) {
        fail(skill, 'frontmatter: description is shorter than 40 characters.');
      } else {
        ok(skill, 'frontmatter: description is focused and detailed.');
      }
      if (fm.name && fm.name.length > 64) {
        fail(skill, 'frontmatter: name exceeds 64 characters.');
      }
      if (fm.description && fm.description.length > 1024) {
        fail(skill, 'frontmatter: description exceeds 1024 characters.');
      }
      if (fm.description) {
        skillDescriptions.set(skill, fm.description);
      }

      const triggersFile = path.join(ROOT_DIR, 'evals/triggers.json');
      if (fs.existsSync(triggersFile)) {
        try {
          const tr = JSON.parse(fs.readFileSync(triggersFile, 'utf8'));
          if (!tr[skill]) {
            fail(skill, 'Missing entry in evals/triggers.json (skill without trigger tests).');
          } else if ((tr[skill].should || []).length < 2 || (tr[skill].should_not || []).length < 2) {
            fail(skill, 'evals/triggers.json must have at least 2 should and 2 should_not prompts.');
          } else {
            ok(skill, 'Registered in evals/triggers.json.');
          }
        } catch (_) {}
      }
    }

    // --- 2. README.md ---
    const readmePath = path.join(dir, 'README.md');
    if (!fs.existsSync(readmePath)) {
      fail(skill, 'Missing README.md — skill documentation is required.');
    } else {
      const readme = fs.readFileSync(readmePath, 'utf-8');
      if (readme.trim().length < 400) fail(skill, 'README.md is shorter than 400 characters — expand skill documentation.');
      else ok(skill, 'README.md present and complete.');
    }

    // --- 3. CSV catalogs ---
    const dataDir = path.join(dir, 'data');
    if (fs.existsSync(dataDir)) {
      const csvFiles = fs.readdirSync(dataDir).filter(f => f.toLowerCase().endsWith('.csv'));
      if (csvFiles.length === 0) warn(skill, 'data/ exists without any CSV catalogs.');
      for (const csvName of csvFiles) {
        const csvPath = path.join(dataDir, csvName);
        const content = fs.readFileSync(csvPath, 'utf-8');
        if (content.trim().length === 0) {
          fail(skill, `data/${csvName} is empty.`);
          continue;
        }
        const { headers, rows } = parseCSV(content);
        const copies = csvCopies.get(csvName) || [];
        copies.push({ skill, content });
        csvCopies.set(csvName, copies);
        if (headers.filter(Boolean).length < 2) {
          fail(skill, `data/${csvName}: fewer than two column headers.`);
          continue;
        }
        const emptyHeaders = headers.filter(h => !h && headers.length > 0);
        if (emptyHeaders.length > 0) warn(skill, `data/${csvName}: ${emptyHeaders.length} empty column headers.`);
        if (rows.length === 0) {
          fail(skill, `data/${csvName}: headers present, but zero data rows.`);
          continue;
        }
        const badRows = rows.filter(r => r.__fieldCount !== headers.length);
        if (badRows.length > 0) {
          fail(skill, `data/${csvName}: ${badRows.length} row(s) have field count ${badRows.map(r => r.__fieldCount).join(',')} instead of ${headers.length}.`);
        } else {
          ok(skill, `data/${csvName}: ${rows.length} rows, RFC4180, field counts match (${headers.length} columns).`);
          if (csvName === 'typography.csv') {
            if (!headers.includes('cyrillic')) {
              fail(skill, 'data/typography.csv: missing required "cyrillic" column (yes/no).');
            } else {
              const emptyCyr = rows.filter(r => !r.cyrillic || (r.cyrillic !== 'yes' && r.cyrillic !== 'no'));
              if (emptyCyr.length > 0) fail(skill, `data/typography.csv: ${emptyCyr.length} rows with empty or invalid cyrillic value.`);
              else ok(skill, 'data/typography.csv: cyrillic column populated correctly.');
            }
          }
          if (csvName === 'backend-antipatterns.csv') {
            if (!headers.includes('stacks')) {
              fail(skill, 'data/backend-antipatterns.csv: missing required "stacks" column.');
            } else {
              const emptyStacks = rows.filter(r => !r.stacks || r.stacks.trim().length === 0);
              if (emptyStacks.length > 0) fail(skill, `data/backend-antipatterns.csv: ${emptyStacks.length} rows with empty stacks column.`);
              else ok(skill, 'data/backend-antipatterns.csv: stacks column populated for all rows.');
            }
          }
        }
      }
    }

    // --- 4. manifest.json: file existence and minimum sizes ---
    const manifestPath = path.join(dir, 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      let manifest = null;
      try {
        manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      } catch (error) {
        fail(skill, `manifest.json is invalid JSON: ${error.message}`);
      }
      if (manifest) {
        const checks = Array.isArray(manifest.checks) ? manifest.checks : [];
        let broken = 0;
        for (const check of checks) {
          if (!check || typeof check.path !== 'string') {
            fail(skill, 'manifest.json: checks entry missing path field.');
            broken++;
            continue;
          }
          const fullPath = path.join(dir, check.path);
          if (!fs.existsSync(fullPath)) {
            fail(skill, `manifest.json: missing file: ${check.path}`);
            broken++;
            continue;
          }
          const minSize = typeof check.minSize === 'number' ? check.minSize : 0;
          if (fs.statSync(fullPath).size < minSize) {
            fail(skill, `manifest.json: ${check.path} is smaller than ${minSize} bytes.`);
            broken++;
          }
        }
        if (broken === 0 && checks.length > 0) {
          ok(skill, `manifest.json: ${checks.length} integrity checks passed.`);
        }
      }
    }

    // --- 5. Byte-identical copies of search.mjs ---
    const searchPath = path.join(dir, 'scripts/search.mjs');
    if (fs.existsSync(searchPath) && fs.existsSync(CANONICAL_SEARCH)) {
      const same = fs.readFileSync(searchPath).equals(fs.readFileSync(CANONICAL_SEARCH));
      if (!same) {
        fail(skill, 'scripts/search.mjs copy drifted from canonical skill-forge/scripts/lib/search.mjs.');
      } else {
        ok(skill, 'Search script matches canonical copy byte-for-byte.');
      }
    }

    // --- 6. Local Markdown links (SKILL.md, README.md, and references/*.md) ---
    const refsDir = path.join(dir, 'references');
    const refMdFiles = fs.existsSync(refsDir)
      ? fs.readdirSync(refsDir).filter(f => f.toLowerCase().endsWith('.md')).map(f => path.join(refsDir, f))
      : [];
    const mdFiles = [skillMdPath, ...(fs.existsSync(readmePath) ? [readmePath] : []), ...refMdFiles];
    let checkedLinks = 0;
    for (const mdFile of mdFiles) {
      const content = fs.readFileSync(mdFile, 'utf-8');
      const { links, invalidAbsolute } = extractLocalLinks(content, path.dirname(mdFile));
      const relMd = path.relative(dir, mdFile);
      for (const absTarget of invalidAbsolute) {
        fail(skill, `Forbidden absolute link in ${relMd}: ${absTarget}`);
      }
      for (const link of links) {
        checkedLinks++;
        if (!fs.existsSync(link)) {
          fail(skill, `Broken link in ${relMd}: ${path.relative(ROOT_DIR, link)}`);
        }
      }
    }
    if (checkedLinks > 0) ok(skill, `Markdown links: ${checkedLinks} local paths verified.`);

    // --- 6.1 Orphan files in references/ (must be referenced in SKILL.md) ---
    if (refMdFiles.length > 0) {
      const orphans = refMdFiles
        .map(f => path.basename(f))
        .filter(name => !skillMd.includes(name));
      if (orphans.length > 0) {
        fail(skill, `Orphan files in references/ (not linked in SKILL.md): ${orphans.join(', ')}`);
      } else {
        ok(skill, `Reference modules (${refMdFiles.length}): no orphans.`);
      }
    }

    // --- 7. Placeholder stubs ---
    const scanTargets = [];
    (function scan(subdir, rel) {
      for (const entry of fs.readdirSync(subdir, { withFileTypes: true })) {
        const relPath = rel ? path.join(rel, entry.name) : entry.name;
        if (entry.isDirectory()) scan(path.join(subdir, entry.name), relPath);
        else scanTargets.push(path.join(ROOT_DIR, 'skills', skill, relPath));
      }
    })(dir, '');

    for (const target of scanTargets) {
      if (target === __filename) continue;
      const stubs = findStubs(target);
      for (const stub of stubs) {
        warn(skill, `Stub in ${path.relative(ROOT_DIR, target)}: ${stub}`);
      }
    }
  }

  console.log('\n🔍 Analyzing skill trigger overlap (Jaccard similarity):');
  const skillList = [...skillDescriptions.keys()];
  let overlapWarnings = 0;
  for (let i = 0; i < skillList.length; i++) {
    for (let j = i + 1; j < skillList.length; j++) {
      const s1 = skillList[i];
      const s2 = skillList[j];
      const sim = jaccardSimilarity(skillDescriptions.get(s1), skillDescriptions.get(s2));
      if (sim > 0.35) {
        warn(`${s1} + ${s2}`, `Possible trigger overlap: Jaccard = ${sim.toFixed(2)} (> 0.35).`);
        overlapWarnings++;
      }
    }
  }
  if (overlapWarnings === 0) {
    ok('collection', `Checked ${(skillList.length * (skillList.length - 1)) / 2} description pairs: zero overlaps above 0.35.`);
  }

  console.log('\n🧾 Shared CSV catalog parity:');
  for (const [csvName, copies] of csvCopies) {
    if (copies.length < 2) continue;
    const variants = new Set(copies.map(entry => entry.content.replace(/\r\n/g, '\n')));
    if (variants.size > 1) {
      fail(copies.map(entry => entry.skill).join(' + '), `data/${csvName}: copies diverged — run npm run sync-data.`);
    } else {
      ok(`${copies.length} skills`, `data/${csvName}: single canonical content across ${copies.length} skill(s).`);
    }
  }

  console.log('\n🔗 Shared script and directive parity:');
  const syncPairs = [
    ['scripts/contrast.mjs', 'skills/design-intelligence/scripts/contrast.mjs'],
    ['AGENTS.md', 'skills/web-ultimate-builder/AGENTS.md']
  ];
  for (const [srcRel, dstRel] of syncPairs) {
    const srcAbs = path.join(ROOT_DIR, srcRel);
    const dstAbs = path.join(ROOT_DIR, dstRel);
    if (fs.existsSync(srcAbs) && fs.existsSync(dstAbs)) {
      const a = fs.readFileSync(srcAbs, 'utf-8').replace(/\r\n/g, '\n');
      const b = fs.readFileSync(dstAbs, 'utf-8').replace(/\r\n/g, '\n');
      if (a !== b) {
        fail('sync', `${dstRel} diverged from ${srcRel} — run npm run sync-data.`);
      } else {
        ok('sync', `${dstRel} matches ${srcRel}.`);
      }
    }
  }

  console.log('\n======================================================');
  if (errors === 0 && warnings === 0) {
    console.log('🎉 Collection valid: all checks passed.');
  } else if (errors === 0) {
    console.log(`🏅 Validation passed with ${warnings} warning(s).`);
  } else {
    console.error(`💥 Errors: ${errors}, Warnings: ${warnings}. Fix issues before release.`);
    process.exit(1);
  }
  console.log('======================================================\n');
}

main();
