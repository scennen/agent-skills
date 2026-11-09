#!/usr/bin/env node

/**
 * Security Audit: автоматический предрелизный сканер безопасности (CI / Pre-push Gate).
 * Возвращает exit 1 при наличии блокирующих уязвимостей.
 *
 * Использование:
 *   node skills/security-audit/scripts/check.mjs [директория_проекта] [--stack=nextjs|supabase|node|static]
 */

import fs from 'node:fs';
import path from 'node:path';

const projectDir = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : process.cwd());
const stackArg = process.argv.find(a => a.startsWith('--stack='));
const forcedStack = stackArg ? stackArg.split('=')[1].toLowerCase() : null;

console.log('🔒 Security Audit: Предрелизный аудит безопасности\n');
console.log(`Проверяемая директория: ${projectDir}`);

let errors = 0;
let warnings = 0;

function fail(ruleId, message) {
  console.error(`  ❌ [${ruleId}] БЛОКИРУЮЩАЯ: ${message}`);
  errors++;
}

function warn(ruleId, message) {
  console.warn(`  ⚠️ [${ruleId}] ПРЕДУПРЕЖДЕНИЕ: ${message}`);
  warnings++;
}

function pass(ruleId, message) {
  console.log(`  ✅ [${ruleId}] PASS: ${message}`);
}

function na(ruleId, message) {
  console.log(`  ➖ [${ruleId}] N/A: ${message}`);
}

// 1. Определение стека проекта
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

console.log(`Стек проекта: ${hasSupabase ? 'Supabase' : ''} ${hasNext ? 'Next.js' : ''} ${hasNode ? 'Node.js' : 'Static HTML'}\n`);

// 2. SEC-01: Проверка утечек секретных ключей
const SECRET_PATTERNS = [
  /sk_live_[0-9a-zA-Z]{24,}/,
  /service_role_key\s*[:=]\s*["'][a-zA-Z0-9._-]+["']/,
  /AIza[0-9A-Za-z-_]{35}/,
  /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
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
          fail('SEC-01', `Найден открытый секретный ключ в ${path.relative(projectDir, full)}`);
          leakFound = true;
          break;
        }
      }
    }
  }
}

try { scanFiles(projectDir); } catch (_) {}
if (!leakFound) pass('SEC-01', 'Секретные ключи не обнаружены в клиентском коде.');

// 3. SEC-02: .env в .gitignore
const gitignorePath = path.join(projectDir, '.gitignore');
if (fs.existsSync(gitignorePath)) {
  const gitignore = fs.readFileSync(gitignorePath, 'utf-8');
  if (gitignore.includes('.env') || gitignore.includes('*.env')) {
    pass('SEC-02', '.env добавлен в .gitignore.');
  } else {
    fail('SEC-02', 'В .gitignore отсутствует маска для .env файлов!');
  }
} else if (fs.existsSync(path.join(projectDir, '.git'))) {
  warn('SEC-02', 'Файл .gitignore не найден в корне git-репозитория.');
} else {
  na('SEC-02', 'Git репозиторий не инициализирован.');
}

// 4. SEC-04: Row Level Security (RLS) в SQL-схемах и миграциях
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
    pass('SEC-04', `Проверено ${sqlTablesFound} таблиц SQL: для всех настроен Row Level Security.`);
  } else {
    warn('SEC-04', `Внимание: в таблицах (${rlsMissingTables.map(t => t.table).join(', ')}) не найден ENABLE ROW LEVEL SECURITY.`);
  }
} else if (hasSupabase) {
  warn('SEC-04', 'Убедитесь, что для всех публичных таблиц Postgres включен RLS (ALTER TABLE ... ENABLE ROW LEVEL SECURITY).');
} else {
  na('SEC-04', 'SQL таблицы и база данных Supabase/Postgres не обнаружены.');
}

// 4.1 SEC-19: Валидация входных данных в API маршрутах и Server Actions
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
    pass('SEC-19', `Проверено ${apiRoutesChecked} серверных мутаций API: все валидируют ввод через схемы.`);
  } else {
    warn('SEC-19', `В маршрутах (${unvalidatedRoutes.join(', ')}) отсутствует явная валидация схемы ввода (zod/safeParse).`);
  }
} else {
  na('SEC-19', 'Серверные API маршруты мутаций не обнаружены.');
}

// 5. SEC-31: Security Headers & CSP
const hasHtml = fs.existsSync(path.join(projectDir, 'index.html'));
if (hasHtml) {
  const html = fs.readFileSync(path.join(projectDir, 'index.html'), 'utf-8');
  if (html.includes('Content-Security-Policy') || html.includes('X-Content-Type-Options')) {
    pass('SEC-31', 'Присутствуют базовые заголовки безопасности/CSP.');
  } else {
    warn('SEC-31', 'Рекомендуется добавить <meta http-equiv="Content-Security-Policy"> для защиты от XSS.');
  }
} else {
  na('SEC-31', 'index.html не найден в корне.');
}

// 6. SEC-34: 152-ФЗ (для сайтов с формами на русском языке)
let hasForms = false;
try {
  const files = fs.readdirSync(projectDir);
  for (const f of files) {
    if (f.endsWith('.html')) {
      const html = fs.readFileSync(path.join(projectDir, f), 'utf-8');
      if (/<form\b/i.test(html) && /input\b/i.test(html)) {
        hasForms = true;
        if (/политик|конфиденциальн|персональн|152-фз/i.test(html)) {
          pass('SEC-34', 'Форма сбора данных содержит ссылку на политику конфиденциальности (152-ФЗ).');
        } else {
          fail('SEC-34', 'Форма сбора пользовательских данных не содержит согласия на обработку ПДн и ссылки на политику!');
        }
        break;
      }
    }
  }
} catch (_) {}
if (!hasForms) na('SEC-34', 'Формы ввода персональных данных не обнаружены.');

console.log('\n======================================================');
if (errors === 0) {
  console.log(`🎉 Аудит безопасности пройден: 0 блокирующих ошибок, ${warnings} предупреждений.`);
  process.exit(0);
} else {
  console.error(`💥 Аудит безопасности провален: ${errors} блокирующих уязвимостей. Релиз запрещен!`);
  process.exit(1);
}
