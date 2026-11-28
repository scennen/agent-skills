#!/usr/bin/env node

/**
 * agent-skills: new skill scaffold generator.
 *
 * Usage:
 *   node new-skill.mjs <skill-name> --description "Focused skill scope and triggers"
 *   node new-skill.mjs <skill-name> --description "..." --with-data
 *
 * Output:
 *   skills/<skill-name>/
 *     SKILL.md      — manifest with collection-compliant frontmatter
 *     README.md     — human-readable skill documentation
 *     scripts/      — (optional) byte-identical copy of canonical search helper
 *     data/         — (optional) CSV catalog template
 *     references/   — deep knowledge modules
 *
 * Run validation after generation: node skills/skill-forge/scripts/validate.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../..');
const SKILLS_DIR = path.join(ROOT_DIR, 'skills');
const CANONICAL_SEARCH = path.join(SKILLS_DIR, 'skill-forge/scripts/lib/search.mjs');

const args = process.argv.slice(2);
const name = args.find(arg => !arg.startsWith('--'));
const descIdx = args.indexOf('--description');
const description = descIdx !== -1 ? args[descIdx + 1] : null;
const withData = args.includes('--with-data');
const withSearch = args.includes('--with-search');

if (!name) {
  console.log(`
New Skill Scaffold Generator (Skill Forge)

Usage:
  node new-skill.mjs <skill-name> --description "Focused skill scope and triggers"
  node new-skill.mjs <skill-name> --description "..." --with-data
  node new-skill.mjs <skill-name> --description "..." --with-data --with-search

Flags:
  --with-data      create data/ with a sample glossary CSV catalog
  --with-search    copy canonical scripts/search.mjs (requires data/)

Naming rules:
  - kebab-case, lowercase ASCII letters, digits, and hyphens only;
  - skill name = directory name = frontmatter name field.
`);
  process.exit(0);
}

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error(`❌ Name "${name}" violates kebab-case rules (lowercase ASCII letters, digits, hyphens).`);
  process.exit(1);
}

const targetDir = path.join(SKILLS_DIR, name);
if (fs.existsSync(targetDir)) {
  console.error(`❌ Skill "${name}" already exists: ${path.relative(ROOT_DIR, targetDir)}`);
  process.exit(1);
}

if (!description || description.trim().length < 40) {
  console.error('❌ Provide a skill scope with --description (at least 40 characters).');
  console.error('   The description acts as the agent trigger definition.');
  process.exit(1);
}

/** Formats kebab-case slug as Title Case for headings. */
function humanName(slug) {
  return slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const today = new Date().toISOString().slice(0, 10);

const skillMd = `---
name: ${name}
version: 0.1.0
description: >-
  ${description.trim()}
---

# ${humanName(name)}

This skill owns one focused engineering domain. It stays scoped and delegates neighbor domains to sibling skills.

---

## 🚫 Anti-Manifest (What This Skill Rejects)

1. List 3–5 concrete guardrails that reject fragile shortcuts in your domain.
2. State each rule as a verifiable check paired with \`Instead:\` and \`Why:\`.
3. Define one governing domain law here.

---

## 🧭 Skill Router

| Task | Module |
| :--- | :--- |
| Replace with real modules | Link \`references/01-<topic>.md\` here |

Composition rule: \`references/\` modules hold execution guidance, \`data/\` holds catalogs, and \`templates/\` holds artifacts. One topic per module.

---

## ⚙️ Quick Start

1. Describe the first step an agent executes after activation.
2. Document CLI helpers when the skill ships executable tools:

\`\`\`bash
${withSearch ? 'node scripts/search.mjs "<query>" --domain <domain>' : '# add initial agent verification command'}
\`\`\`

---

## 🤝 Integration with Sibling Skills

* Upstream neighbor — what this skill receives as input.
* Downstream neighbor — what this skill hands off.
* Orchestrator \`intent-pipeline\` — where this skill fits in end-to-end delivery.

---

## 🚦 Definition of Done

Submit work only after verifying all gates:

1. Every check must be objective and machine-verifiable where possible.
2. State each completion criterion as a binary yes/no check.
`;

const readmeMd = `# ${humanName(name)}

> Short summary explaining domain scope and when coding agents should activate this skill.

## Focus

This skill handles one specialized task with concrete rules, domain examples, and deterministic checks.

## Activation Triggers

List representative user requests that trigger this skill cleanly without overlapping sibling skills.

## Directory Structure

\`\`\`
${name}/
├── SKILL.md        # manifest: trigger description, router, completion criteria
├── README.md       # human-readable overview
├── references/     # focused knowledge modules
├── data/           # curated RFC4180 CSV catalogs
├── templates/      # reusable templates and tokens
└── scripts/        # zero-dependency CLI helpers
\`\`\`

## Tools${withSearch ? `

\`\`\`bash
node scripts/search.mjs "<query>" --domain <domain>
\`\`\`
` : `

This skill currently ships without standalone CLI scripts; add them via \`skill-forge\`.
`}

## Collection Standards

This skill follows all repository quality bars:

1. Quality Floor from root \`AGENTS.md\`.
2. ASD-STE100 concise active-voice copy guidelines.
3. Zero unresolved stubs validated by \`validate.mjs\` and \`prose-check.mjs\`.

Validate the collection after edits:

\`\`\`bash
node skills/skill-forge/scripts/validate.mjs
\`\`\`
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.mkdirSync(path.join(targetDir, 'references'), { recursive: true });
fs.mkdirSync(path.join(targetDir, 'templates'), { recursive: true });
fs.mkdirSync(path.join(targetDir, 'examples'), { recursive: true });
fs.writeFileSync(path.join(targetDir, 'SKILL.md'), skillMd);
fs.writeFileSync(path.join(targetDir, 'README.md'), readmeMd);

if (withSearch || withData) {
  fs.mkdirSync(path.join(targetDir, 'data'), { recursive: true });
  const demoCsv = `Term,Category,Definition,Example,See Also
${humanName(name)},Example,Populate clear definitions for your domain terminology.,Aligned with terminology inside references/.,
`;
  fs.writeFileSync(path.join(targetDir, 'data', 'glossary.csv'), demoCsv);
}

if (withSearch) {
  if (fs.existsSync(CANONICAL_SEARCH)) {
    fs.mkdirSync(path.join(targetDir, 'scripts'), { recursive: true });
    fs.copyFileSync(CANONICAL_SEARCH, path.join(targetDir, 'scripts', 'search.mjs'));
  } else {
    console.error('⚠️ Canonical search helper not found; search.mjs was not copied.');
  }
}

console.log('✅ Skill scaffold created:\n');
console.log(`   ${path.relative(ROOT_DIR, targetDir)}`);
console.log('     SKILL.md / README.md / references/ / templates/ / examples/');
if (withData) console.log('     data/ + sample glossary.csv');
if (withSearch) console.log('     scripts/search.mjs — byte-identical copy of canonical helper');
console.log('\nNext steps per Skill Forge rules:');
console.log('   1. Populate SKILL.md navigation table with modules in references/.');
console.log('   2. Register positive and negative triggers in evals/triggers.json.');
console.log('   3. Bump version from 0.1.0 to 1.0.0 once modules are ready.');
console.log('   4. Validate the collection: node skills/skill-forge/scripts/validate.mjs');
console.log(`   Created at: ${today}`);
