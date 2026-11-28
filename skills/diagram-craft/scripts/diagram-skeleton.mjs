#!/usr/bin/env node
/**
 * diagram-skeleton — Mermaid diagram skeleton generator by type.
 *
 * Usage:
 *   node diagram-skeleton.mjs --type flowchart|sequence|er|state|gantt [--title "Title"] [--out file.md]
 *   node diagram-skeleton.mjs --selftest
 *
 * Exit codes: 0 — ok; 1 — error; 2 — usage error.
 */
const TYPES = ['flowchart', 'sequence', 'er', 'state', 'gantt'];

export function skeleton(type, title) {
  const t = title || 'Untitled';
  switch (type) {
    case 'flowchart':
      return `flowchart LR\n  A[${t}: input] -->|action| B[What happens]\n  B --> C[(Result)]\n  B -->|decline| D[What we show]`;
    case 'sequence':
      return `sequenceDiagram\n  autonumber\n  participant U as User\n  participant S as Service\n  participant R as Storage\n  U->>S: ${t} (request)\n  S->>R: read/write\n  R-->>S: response\n  S-->>U: result`;
    case 'er':
      return `erDiagram\n  ENTITY_A ||--o{ ENTITY_B : "${t}"\n  ENTITY_A {\n    string id PK\n  }\n  ENTITY_B {\n    string id PK\n    string entity_a_id FK\n  }`;
    case 'state':
      return `stateDiagram-v2\n  [*] --> initial\n  initial --> in_progress: start (${t})\n  in_progress --> done: success\n  in_progress --> failed: error\n  done --> [*]`;
    case 'gantt':
      return `gantt\n  title ${t}\n  dateFormat YYYY-MM-DD\n  section Phase 1\n  Task 1: a1, 2026-11-16, 3d\n  section Phase 2\n  Task 2: after a1, 4d`;
    default:
      throw new Error(`unknown type "${type}" (available: ${TYPES.join(', ')})`);
  }
}

if (process.argv.includes('--selftest')) {
  try {
    for (const type of TYPES) {
      const out = skeleton(type, 'Test');
      if (!out || out.length < 40) throw new Error(`${type}: skeleton too short`);
    }
    console.log('DIAGRAM-SKELETON selftest: ok (5/5 types)');
    process.exit(0);
  } catch (e) { console.error(`DIAGRAM-SKELETON selftest FAIL: ${e.message}`); process.exit(1); }
}
import fs from 'node:fs';
const args = process.argv.slice(2);
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const type = get('--type'), title = get('--title') || 'Title';
if (!type || !TYPES.includes(type)) { console.error(`Usage: diagram-skeleton.mjs --type ${TYPES.join('|')} [--title "..."] [--out file.md]`); process.exit(2); }
const out = '```mermaid\n' + skeleton(type, title) + '\n```\n';
const outFile = get('--out');
if (outFile) { fs.writeFileSync(outFile, out); console.log(`Done: ${outFile}`); } else process.stdout.write(out);
