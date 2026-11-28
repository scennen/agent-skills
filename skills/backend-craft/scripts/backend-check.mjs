#!/usr/bin/env node

/**
 * Backend Craft: static analyzer for SQL migrations, schemas, and API routes.
 * Enforces:
 *  1. [SQL-RLS]: Row Level Security (ENABLE ROW LEVEL SECURITY) on every created table.
 *  2. [SQL-MONEY]: forbid FLOAT/REAL/DOUBLE PRECISION for money columns.
 *  3. [SQL-PERF]: forbid OFFSET pagination in SQL queries.
 *  4. [API-ZOD]: require input schema validation (Zod safeParse) on mutation endpoints.
 *  5. [API-RESILIENCE]: forbid empty catch {} blocks.
 */

import fs from 'node:fs';
import path from 'node:path';

const argPath = process.argv.slice(2).find(a => !a.startsWith('--')) || process.cwd();
const target = path.resolve(argPath);

const errors = [];
const warnings = [];

function lineAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++;
  }
  return line;
}

function checkSqlFile(content, filePath) {
  // 1. Every created table must enable Row Level Security
  const createdTables = [...content.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-zA-Z0-9_]+)/gi)]
    .map(m => ({ name: m[1], index: m.index }));

  for (const table of createdTables) {
    const rlsRegex = new RegExp(`ALTER\\s+TABLE\\s+(?:public\\.)?${table.name}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i');
    if (!rlsRegex.test(content)) {
      errors.push(`[SQL-RLS] ${path.basename(filePath)}:${lineAt(content, table.index)} Table "${table.name}" created without ENABLE ROW LEVEL SECURITY.`);
    }
  }

  // 2. Forbid storing monetary values in FLOAT/REAL/DOUBLE
  const moneyRe = /(?:price|amount|balance|total|cost|cents)\s+(?:FLOAT|REAL|DOUBLE\s+PRECISION)/gi;
  let mm;
  while ((mm = moneyRe.exec(content)) !== null) {
    errors.push(`[SQL-MONEY] ${path.basename(filePath)}:${lineAt(content, mm.index)} Forbidden FLOAT/REAL type for monetary column. Use BIGINT (minor units) or NUMERIC(12,2).`);
  }

  // 3. Forbid OFFSET pagination in queries
  const offsetRe = /\bOFFSET\s+(?:\$\d+|\?|\d+)/gi;
  let om;
  while ((om = offsetRe.exec(content)) !== null) {
    errors.push(`[SQL-PERF] ${path.basename(filePath)}:${lineAt(content, om.index)} Forbidden OFFSET pagination. Use keyset cursor pagination: WHERE (created_at, id) < ($1, $2).`);
  }
}

function checkApiRoute(content, filePath) {
  // Require input validation (Zod / Valibot) on mutation handlers (POST / PUT / PATCH / DELETE)
  const isMutationRoute = /export\s+(?:async\s+)?function\s+(?:POST|PUT|PATCH|DELETE)\b/.test(content) ||
                          /\.(?:post|put|patch|delete)\s*\(/.test(content);

  if (isMutationRoute) {
    const hasValidation = /\b(?:z\.object|safeParse|parseAsync|v\.object|\.parse\()\b/.test(content);
    if (!hasValidation) {
      errors.push(`[API-ZOD] ${path.basename(filePath)}:1 Mutation endpoint (POST/PUT/PATCH/DELETE) is missing server-side input validation (Zod safeParse).`);
    }
  }

  // Forbid empty catch blocks
  const emptyCatchRe = /catch\s*(?:\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*\s*)*\}/g;
  let cm;
  while ((cm = emptyCatchRe.exec(content)) !== null) {
    errors.push(`[API-RESILIENCE] ${path.basename(filePath)}:${lineAt(content, cm.index)} Empty catch {} block found. Log failures and return a structured error response.`);
  }

  // Forbid template literal SQL interpolation (SQL injection risk)
  const sqliRe = /\.query\s*\(\s*`[^`]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^`]*\$\{[^}]+\}[^`]*`/gi;
  let sm;
  while ((sm = sqliRe.exec(content)) !== null) {
    errors.push(`[SQL-INJECTION] ${path.basename(filePath)}:${lineAt(content, sm.index)} String interpolation inside SQL query is forbidden. Use parameterized queries ($1, $2).`);
  }
}

function collectFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  if (fs.statSync(dir).isDirectory()) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...collectFiles(full));
      else if (/\.(sql|ts|js|mjs|tsx|jsx)$/i.test(entry.name)) out.push(full);
    }
  } else if (/\.(sql|ts|js|mjs|tsx|jsx)$/i.test(dir)) {
    out.push(dir);
  }
  return out;
}

console.log('🛡️  Backend Craft: Static SQL schema and API analyzer\n');

const files = collectFiles(target);
if (files.length === 0) {
  console.log('➖ No backend files (.sql, .ts, .js) found.');
  process.exit(0);
}

for (const f of files) {
  const content = fs.readFileSync(f, 'utf-8');
  if (f.endsWith('.sql')) {
    checkSqlFile(content, f);
  } else {
    checkApiRoute(content, f);
  }
}

if (errors.length > 0) {
  console.error(`💥 Found ${errors.length} backend violation(s):`);
  for (const err of errors) console.error(`  ❌ ${err}`);
  process.exit(1);
}

console.log(`✅ Checked ${files.length} backend file(s): 0 errors, all standards satisfied.`);
process.exit(0);
