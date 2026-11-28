#!/usr/bin/env node

/**
 * Security Audit: automated pre-release security scanner (CI / Pre-push Gate).
 * Exits with status 1 if any blocking vulnerabilities are detected.
 *
 * Usage:
 *   node skills/security-audit/scripts/check.mjs [project_dir] [--stack=nextjs|supabase|node|static]
 */

import fs from 'node:fs';
import path from 'node:path';

const projectDir = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : process.cwd());
const stackArg = process.argv.find(a => a.startsWith('--stack='));
const forcedStack = stackArg ? stackArg.split('=')[1].toLowerCase() : null;

console.log('🔒 Security Audit: Pre-release security scan\n');
console.log(`Target directory: ${projectDir}`);

let errors = 0;
let warnings = 0;

function fail(ruleId, message) {
  console.error(`  ❌ [${ruleId}] BLOCKING: ${message}`);
  errors++;
}

function warn(ruleId, message) {
  console.warn(`  ⚠️ [${ruleId}] WARNING: ${message}`);
  warnings++;
}

function pass(ruleId, message) {
  console.log(`  ✅ [${ruleId}] PASS: ${message}`);
}

function na(ruleId, message) {
  console.log(`  ➖ [${ruleId}] N/A: ${message}`);
}

// 1. Detect project stack
let hasSupabase = false;
let hasNext = false;
let hasNode = false;
let hasStatic = true;

const pkgPath = path.join(projectDir, 'package.json');
if (fs.existsSync(pkgPath)) {
  hasStatic = false;
  hasNode = true;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    if (deps['next']) hasNext = true;
    if (deps['@supabase/supabase-js'] || deps['supabase']) hasSupabase = true;
  } catch (_) {}
}

if (forcedStack === 'supabase') hasSupabase = true;
if (forcedStack === 'nextjs') hasNext = true;
if (forcedStack === 'static') { hasStatic = true; hasNode = false; hasSupabase = false; }

console.log(`Detected stack: ${hasSupabase ? 'Supabase ' : ''}${hasNext ? 'Next.js ' : ''}${hasNode ? 'Node.js' : 'Static HTML'}\n`);

// 2. SEC-01: Scan for leaked secret keys
const SECRET_PATTERNS = [
  /sk_live_[0-9a-zA-Z]{24,}/,
  /sk-ant-[0-9a-zA-Z_-]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /github_pat_[0-9a-zA-Z_]{20,}/,
  /xox[baprs]-[0-9a-zA-Z-]{10,}/,
  /postgres(?:ql)?:\/\/[^:\s"']+:[^@\s"']{4,}@(?!localhost|127\.0\.0\.1|example\.com)[^\s"']+/,
  /service_role_key\s*[:=]\s*["'][a-zA-Z0-9._-]+["']/,
  /AIza[0-9A-Za-z-_]{35}/,
  /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /ghp_[0-9a-zA-Z]{36}/
];

let leakFound = false;
function scanFiles(dir, maxDepth = 4, currentDepth = 0) {
  if (currentDepth > maxDepth || leakFound) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanFiles(full, maxDepth, currentDepth + 1);
    } else if (/\.(m?js|ts|tsx|jsx|json|html|env)$/i.test(entry.name)) {
      if (entry.name === 'package-lock.json') continue;
      const content = fs.readFileSync(full, 'utf-8');
      for (const pattern of SECRET_PATTERNS) {
        if (pattern.test(content)) {
          fail('SEC-01', `Exposed secret key found in ${path.relative(projectDir, full)}`);
          leakFound = true;
          break;
        }
      }
    }
  }
}

try { scanFiles(projectDir); } catch (_) {}
if (!leakFound) pass('SEC-01', 'No exposed secret keys detected in scanned files.');

// 3. SEC-02: .env in .gitignore
const gitignorePath = path.join(projectDir, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const gitignore = fs.readFileSync(gitignorePath, 'utf-8');
  if (gitignore.includes('.env') || gitignore.includes('*.env')) {
    pass('SEC-02', '.env pattern is present in .gitignore.');
  } else {
    fail('SEC-02', '.gitignore is missing an .env ignore pattern!');
  }
} else if (fs.existsSync(path.join(projectDir, '.git'))) {
  warn('SEC-02', 'No .gitignore file found at repository root.');
} else {
  na('SEC-02', 'Git repository not initialized in target directory.');
}

// 4. SEC-04: Row Level Security (RLS) in SQL schemas and migrations
let sqlTablesFound = 0;
let rlsMissingTables = [];

function scanSqlFiles(dir, maxDepth = 4, currentDepth = 0) {
  if (currentDepth > maxDepth) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanSqlFiles(full, maxDepth, currentDepth + 1);
    } else if (entry.name.endsWith('.sql')) {
      const sql = fs.readFileSync(full, 'utf-8');
      const createTableMatches = [...sql.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-zA-Z0-9_]+)/gi)];
      for (const m of createTableMatches) {
        sqlTablesFound++;
        const tableName = m[1];
        const rlsRegex = new RegExp(`ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i');
        const tableRlsRegex = new RegExp(`ALTER\\s+TABLE\\s+(?:public\\.)?${tableName}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i');
        if (!rlsRegex.test(sql) && !tableRlsRegex.test(sql)) {
          rlsMissingTables.push({ table: tableName, file: path.relative(projectDir, full) });
        }
      }
    }
  }
}

try { scanSqlFiles(projectDir); } catch (_) {}

if (sqlTablesFound > 0) {
  if (rlsMissingTables.length === 0) {
    pass('SEC-04', `Verified ${sqlTablesFound} SQL table(s): Row Level Security enabled.`);
  } else {
    warn('SEC-04', `Warning: tables (${rlsMissingTables.map(t => t.table).join(', ')}) are missing ENABLE ROW LEVEL SECURITY.`);
  }
} else if (hasSupabase) {
  warn('SEC-04', 'Ensure all public Postgres tables have RLS enabled (ALTER TABLE ... ENABLE ROW LEVEL SECURITY).');
} else {
  na('SEC-04', 'No SQL tables or Supabase/Postgres schema detected.');
}

// 4.1 SEC-19: Input schema validation in API routes and Server Actions
let apiRoutesChecked = 0;
let unvalidatedRoutes = [];

function scanApiRoutes(dir, maxDepth = 5, currentDepth = 0) {
  if (currentDepth > maxDepth) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanApiRoutes(full, maxDepth, currentDepth + 1);
    } else if (/\.(ts|js|mjs)$/i.test(entry.name) && (/api[\\/]/.test(full) || /actions[\\/]/.test(full) || /route\.(ts|js)$/i.test(entry.name))) {
      const code = fs.readFileSync(full, 'utf-8');
      const hasMutation = /export\s+(?:async\s+)?function\s+(?:POST|PUT|PATCH)|'use server'/i.test(code);
      if (hasMutation) {
        apiRoutesChecked++;
        const hasValidator = /zod|valibot|yup|joi|safeParse|\.parse\(/i.test(code);
        if (!hasValidator) {
          unvalidatedRoutes.push(path.relative(projectDir, full));
        }
      }
    }
  }
}

try { scanApiRoutes(projectDir); } catch (_) {}

if (apiRoutesChecked > 0) {
  if (unvalidatedRoutes.length === 0) {
    pass('SEC-19', `Checked ${apiRoutesChecked} API mutation route(s): all validate input schemas.`);
  } else {
    warn('SEC-19', `Routes (${unvalidatedRoutes.join(', ')}) lack explicit schema validation (zod/safeParse).`);
  }
} else {
  na('SEC-19', 'No server API mutation routes found.');
}

// 5. SEC-31: Security Headers & CSP
const hasHtml = fs.existsSync(path.join(projectDir, 'index.html'));
if (hasHtml) {
  const html = fs.readFileSync(path.join(projectDir, 'index.html'), 'utf-8');
  if (html.includes('Content-Security-Policy') || html.includes('X-Content-Type-Options')) {
    pass('SEC-31', 'Basic security headers / CSP meta tags present.');
  } else {
    warn('SEC-31', 'Consider adding <meta http-equiv="Content-Security-Policy"> to protect against XSS.');
  }
} else {
  na('SEC-31', 'No index.html found at directory root.');
}

// 6. SEC-34: Privacy policy / consent link on data collection forms
let hasForms = false;
try {
  const files = fs.readdirSync(projectDir);
  for (const f of files) {
    if (f.endsWith('.html')) {
      const html = fs.readFileSync(path.join(projectDir, f), 'utf-8');
      if (/<form\b/i.test(html) && /input\b/i.test(html)) {
        hasForms = true;
        if (/privacy|confidential|terms|gdpr|policy|политик|конфиденциальн|персональн|152-фз/i.test(html)) {
          pass('SEC-34', 'Data collection form references a privacy policy.');
        } else {
          fail('SEC-34', 'Data collection form is missing a privacy policy link or consent notice!');
        }
        break;
      }
    }
  }
} catch (_) {}
if (!hasForms) na('SEC-34', 'No HTML personal data forms found.');

console.log('\n======================================================');
if (errors === 0) {
  console.log(`🎉 Security audit passed: 0 blocking issues, ${warnings} warning(s).`);
  process.exit(0);
} else {
  console.error(`💥 Security audit failed: ${errors} blocking issue(s). Release blocked!`);
  process.exit(1);
}
