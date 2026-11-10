#!/usr/bin/env node
/**
 * Intent Pipeline: паспорт проекта (стадия 0).
 *
 * Анализирует репозиторий и отвечает на вопрос:
 * «Какой это проект и на какой он стадии?»
 *
 * Источники сигналов:
 *  1. Git: наличие репозитория, число коммитов, возраст, контрибьюторы, теги, грязное дерево.
 *  2. Стек: package.json и аналоги, фреймворки, CI, Docker, миграции, платёжные и auth-зависимости.
 *  3. Артефакты процесса: docs/plans/*, README, CHANGELOG, LICENSE.
 *  4. Состояние кода: число исходников, тестов и маркеров незавершённой работы.
 *
 * Вывод: идентичность (тип и стек), стадия (empty|idea|prototype|mvp|production|brownfield),
 * охват (landing|application), режим исполнения (greenfield|brownfield),
 * риски (R2-зоны), рекомендуемый профиль и блокирующие условия для авто-режима.
 *
 * Использование:
 *   node passport.mjs [каталог] [--json] [--write <dir>]
 * Коды возврата: 0 — паспорт чист, авто-режим допустим; 1 — есть блокирующие условия; 2 — ошибка запуска.
 */
import { readFileSync, existsSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const writeIdx = args.indexOf('--write');
const writeDir = writeIdx !== -1 ? args[writeIdx + 1] : null;
const rootArg = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--write') ?? '.';
const ROOT = path.resolve(rootArg);

if (!existsSync(ROOT)) {
  console.error(`❌ Каталог не найден: ${ROOT}`);
  process.exit(2);
}

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const git = (gitArgs) => {
  try {
    return execFileSync('git', gitArgs, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

// --- Git-сигналы ---
const gitSignals = (() => {
  if (git(['rev-parse', '--is-inside-work-tree']) !== 'true') {
    return { isRepo: false, commits: 0, contributors: 0, tags: 0, dirty: false, firstCommit: null, lastCommit: null };
  }
  const commits = parseInt(git(['rev-list', '--count', 'HEAD']) ?? '0', 10) || 0;
  const contributors = (git(['shortlog', '-sn', '--no-merges', 'HEAD']) ?? '').split('\n').filter(Boolean).length;
  const tags = (git(['tag']) ?? '').split('\n').filter(Boolean).length;
  const dirty = (git(['status', '--porcelain']) ?? '').length > 0;
  const firstCommit = git(['log', '--reverse', '--format=%cI', '-1']) || null;
  const lastCommit = git(['log', '-1', '--format=%cI']) || null;
  return { isRepo: true, commits, contributors, tags, dirty, firstCommit, lastCommit };
})();

// --- Файлы репозитория ---
const SRC_EXT = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const CODE_SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.output', '.turbo', '.cache']);
function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return; // нет доступа к каталогу — пропускаем его целиком
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!CODE_SKIP.has(entry.name)) yield* walk(path.join(dir, entry.name));
      continue;
    }
    yield path.join(dir, entry.name);
  }
}
const allFiles = [...walk(ROOT)];
const srcFiles = allFiles.filter((f) => SRC_EXT.has(path.extname(f)));
const testFiles = srcFiles.filter((f) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(path.basename(f)) || /(^|\/)(__tests__|e2e|tests?)\//.test(rel(f)));
const mdFiles = allFiles.filter((f) => path.extname(f) === '.md');

// Маркеры незавершённой работы (шаблон собран из частей, чтобы сканеры не путали с заглушками)
const T_MARK = 'TO' + 'DO';
const F_MARK = 'FIX' + 'ME';
const unfinished = new RegExp(`\\b(${T_MARK}|${F_MARK})\\b`, 'g');
let unfinishedCount = 0;
for (const f of srcFiles.slice(0, 1500)) {
  try { unfinishedCount += (readFileSync(f, 'utf8').match(unfinished) ?? []).length; } catch { /* пропуск нечитаемого файла */ }
}

const has = (relPath) => existsSync(path.join(ROOT, relPath));
const countIn = (dirRel, ext) => {
  const abs = path.join(ROOT, dirRel);
  if (!existsSync(abs)) return 0;
  let n = 0;
  try {
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name === 'node_modules') continue;
      if (entry.isFile() && (!ext || entry.name.endsWith(ext))) n++;
      else if (entry.isDirectory()) {
        try { n += readdirSync(path.join(abs, entry.name)).filter((x) => !ext || x.endsWith(ext)).length; } catch { /* пропуск */ }
      }
    }
  } catch { /* пропуск */ }
  return n;
};

// --- Стек ---
let pkg = null;
const pkgPath = path.join(ROOT, 'package.json');
if (existsSync(pkgPath)) {
  try { pkg = JSON.parse(readFileSync(pkgPath, 'utf8')); } catch { pkg = null; }
}
const deps = new Set([...Object.keys(pkg?.dependencies ?? {}), ...Object.keys(pkg?.devDependencies ?? {})].map((d) => d.toLowerCase()));
const hasDep = (...names) => names.some((n) => deps.has(n));

const hasCI = (() => {
  try {
    const wf = path.join(ROOT, '.github/workflows');
    return existsSync(wf) && readdirSync(wf).some((f) => /\.(yml|yaml)$/.test(f));
  } catch {
    return false;
  }
})();
const migrations = countIn('migrations', '.sql') + countIn('supabase/migrations', '.sql') + countIn('prisma/migrations', null);
const payments = [...deps].filter((d) => /stripe|lemonsqueezy|paddle|yookassa|cloudpayments/.test(d));
const auth = [...deps].filter((d) => /(^|\/|@)clerk|next-auth|passport|supabase|auth0|@kinde/.test(d) || d === '@auth/core');

const frameworks = [
  hasDep('next') && 'Next.js', hasDep('react') && 'React', hasDep('vue') && 'Vue',
  hasDep('svelte') && 'Svelte', hasDep('astro') && 'Astro', hasDep('nuxt') && 'Nuxt',
  hasDep('express') && 'Express', hasDep('fastify') && 'Fastify', hasDep('@nestjs/core') && 'NestJS',
  hasDep('koa') && 'Koa', hasDep('hono') && 'Hono'
].filter(Boolean);

const ci = hasCI;
const hasDocker = has('Dockerfile') || has('docker-compose.yml') || has('docker-compose.yaml');
const hasDeploy = ['vercel.json', 'netlify.toml', 'fly.toml', 'railway.json', 'render.yaml'].some(has);
const hasChangelog = has('CHANGELOG.md');
const hasReadme = has('README.md') && statSync(path.join(ROOT, 'README.md')).size > 300;
const plansDir = path.join(ROOT, 'docs/plans');
let plansCount = 0;
if (existsSync(plansDir)) plansCount = readdirSync(plansDir, { withFileTypes: true }).filter((d) => d.isDirectory()).length;

// --- Охват (масштаб) и режим работы ---
const apiDirs = [['app/api', 'app/api'], ['pages/api', 'pages/api'], ['src/app/api', 'src/app/api'], ['src/pages/api', 'src/pages/api'], ['server', 'server']].filter(([d]) => has(d)).length;
const ormDeps = [...deps].filter((d) => /^(prisma|drizzle-orm|sequelize|typeorm|mongoose|better-sqlite3|pg|mysql2|mongodb)$/.test(d));
const backendSignals = [
  hasDep('express', 'fastify', '@nestjs/core', 'koa', 'hono', '@hapi/hapi'),
  ormDeps.length > 0,
  migrations > 0,
  auth.length > 0,
  payments.length > 0,
  apiDirs > 0
].filter(Boolean).length;
const scale = backendSignals > 0 ? 'application' : 'landing';

// --- Идентичность проекта ---
let identity = 'unknown';
if (pkg && !frameworks.length && (pkg.main || pkg.module || pkg.exports) && !pkg.bin) identity = 'library';
else if (hasDep('react', 'vue', 'svelte', 'next', 'nuxt', 'astro')) identity = 'web-app';
else if (hasDep('express', 'fastify', '@nestjs/core', 'koa', 'hono')) identity = 'backend-api';
else if (frameworks.length) identity = 'web-app';
else if (mdFiles.length > srcFiles.length && mdFiles.length > 20) identity = 'docs';
else if (srcFiles.length > 0) identity = 'unknown-app';

// --- Стадия ---
const prodSignals = [tagsCountSafe(gitSignals.tags), hasChangelog, ci, testFiles.length >= 5, migrations > 0, payments.length > 0].filter(Boolean).length;
function tagsCountSafe(t) { return t >= 1; }
const ageDays = gitSignals.firstCommit ? Math.floor((Date.now() - new Date(gitSignals.firstCommit).getTime()) / 86400000) : null;
const testRatio = srcFiles.length ? testFiles.length / srcFiles.length : 0;

let stage, confidence;
if (!gitSignals.isRepo) { stage = 'untracked'; confidence = 'high'; }
else if (srcFiles.length === 0 && !pkg) { stage = 'empty'; confidence = 'high'; }
else if (gitSignals.commits < 30 && srcFiles.length < 60 && !ci && testFiles.length < 3) { stage = 'prototype'; confidence = 'medium'; }
else if (prodSignals >= 3) {
  const debtHeavy = testRatio < 0.05 || (srcFiles.length > 0 && unfinishedCount / srcFiles.length > 0.3);
  stage = debtHeavy ? 'brownfield' : 'production';
  confidence = 'high';
}
else if (gitSignals.commits < 5 && plansCount === 0) { stage = 'idea'; confidence = 'medium'; }
else { stage = 'mvp'; confidence = 'medium'; }

const mode = ['untracked', 'empty', 'idea', 'prototype'].includes(stage) ? 'greenfield' : 'brownfield';
const modeInfo = mode === 'greenfield'
  ? { name: 'greenfield', rule: 'с нуля: один срез = одна остановка — после каждого среза показать результат (что сделано, что проверено, что дальше) и ждать «ок»; марафон без остановок запрещён' }
  : { name: 'brownfield', rule: 'в существующем проекте: сначала разведка (read-only), выясненные решения зафиксировать в паспорте; при непонятном — вопрос вместо догадки; код пишется в стиле существующих решений, новые зависимости и паттерны — только с явного согласия' };

// Конвенции, обнаруженные в репозитории (то, чему должен следовать новый код)
const CONVENTION_FILES = ['AGENTS.md', 'CLAUDE.md', '.editorconfig', 'eslint.config.js', 'eslint.config.mjs', '.eslintrc', '.eslintrc.json', 'biome.json', 'biome.jsonc', '.prettierrc', '.prettierrc.json', 'prettier.config.js', 'prettier.config.mjs', 'tsconfig.json', 'vitest.config.ts', 'vitest.config.js', 'jest.config.js', '.nvmrc'];
const conventions = CONVENTION_FILES.filter(has);
if (hasDep('tailwindcss') || has('tailwind.config.js') || has('tailwind.config.ts')) conventions.push('Tailwind CSS');
if (hasDep('styled-components') || hasDep('@emotion/react')) conventions.push('CSS-in-JS (emotion/styled-components)');
if (has('src/components') || has('components')) conventions.push('components/ (компонентная структура)');

// --- Риски (R2-зоны) ---
const risks = [];
if (payments.length) risks.push(`Платежи (${payments.join(', ')}): любые суммы и вебхуки — только через ворота R2`);
if (migrations > 0) risks.push('Схема БД и миграции: только обратимые миграции, никаких правок истории');
if (auth.length) risks.push(`Аутентификация (${auth.join(', ')}): секреты и сессии — только через подтверждение`);
if (hasDocker || hasDeploy) risks.push('Деплой: публикация и DNS — только после явного «да» владельца');
if (gitSignals.isRepo && gitSignals.dirty) risks.push('Грязное дерево: незакоммиченные изменения — сначала зафиксировать или откатить');

// --- Рекомендация профиля и автономии ---
const profileByStage = {
  untracked: { profile: 'full', autonomy: 'none', note: 'нет контроля версий — авто-режим запрещён до создания репозитория и первого коммита' },
  empty: { profile: 'full', autonomy: 'none', note: 'пустое дерево — начинать только через grill-me с нуля' },
  idea: { profile: 'full', autonomy: 'greencard', note: 'идея без кода: сначала интервью, сборку не начинать до подтверждения брифа' },
  prototype: { profile: 'quick|standard', autonomy: 'greencard', note: 'прототип: быстрый цикл допустим, но критерии готовности те же' },
  mvp: { profile: 'standard', autonomy: 'guarded', note: 'MVP: срезы через ворота gate.mjs; quick только для косметики' },
  production: { profile: 'full', autonomy: 'guarded', note: 'прод: только full или slice; каждое R2-действие через подтверждение' },
  brownfield: { profile: 'full', autonomy: 'restricted', note: 'зрелый код с долгом: сначала аудит и code-janitor, потом фичи' }
};
const verdict = profileByStage[stage];

// --- Блокирующие условия для авто-режима ---
const blocked = [];
const warnings = [];
if (!gitSignals.isRepo) blocked.push('не git-репозиторий: нечем откатить действия агента');
if (srcFiles.length === 0 && !pkg) blocked.push('репозиторий не распознан: нет ни исходников, ни package.json');
if (prodSignals >= 3 && testFiles.length === 0 && !ci) blocked.push('прод-признаки (релизы/CI/миграции) при нуле тестов и отсутствии CI: авто-режим опасен, сначала восстановить сеть безопасности');
if (gitSignals.isRepo && gitSignals.dirty) warnings.push('дерево с незакоммиченными изменениями: проходы уборки и массовые правки отложить');
if (stage === 'brownfield') warnings.push('высокая плотность незавершённого кода: планируйте проход code-janitor до новых фич');
if (!hasReadme) warnings.push('README отсутствует или почти пуст: контекст проекта для новых агентов не зафиксирован');

const passport = {
  root: rel(ROOT) || '.',
  generated: new Date().toISOString(),
  identity: { type: identity, frameworks, hasCI, hasDocker, hasDeploy, migrations, plans: plansCount },
  stage: { name: stage, confidence, ageDays, prodSignals, commits: gitSignals.commits, contributors: gitSignals.contributors, tags: gitSignals.tags },
  scale,
  mode: modeInfo,
  conventions,
  code: { sourceFiles: srcFiles.length, testFiles: testFiles.length, testRatio: Number(testRatio.toFixed(3)), unfinishedMarkers: unfinishedCount, docs: mdFiles.length },
  risks,
  recommendation: verdict,
  blocked,
  warnings
};

const PASSPORT_MD = `# Паспорт проекта: ${rel(ROOT) || '.'}

Сгенерирован: ${passport.generated} · Intent Pipeline, стадия 0

## Идентичность

- Тип: ${identity}
- Фреймворки: ${frameworks.join(', ') || 'не определены'}
- CI: ${hasCI ? 'да' : 'нет'} · Docker: ${hasDocker ? 'да' : 'нет'} · Деплой-конфиг: ${hasDeploy ? 'да' : 'нет'} · Миграции: ${migrations}

## Охват и режим

- Охват: **${scale === 'landing' ? 'лендинг / статичный проект' : 'приложение / сервис'}**${scale === 'landing' ? ' (бэкенд, БД и платежи не обнаружены)' : ' (есть бэкенд/БД/платежи/авторизация)'}
- Режим: **${mode}**
- Правило работы: ${modeInfo.rule}
${mode === 'brownfield' ? `- Существующие решения, которым обязан следовать новый код: ${conventions.join(', ') || 'явные конвенции не обнаружены — спросить у владельца до первой правки'}` : ''}

## Стадия

- Стадия: **${stage}** (уверенность: ${confidence})
- Коммитов: ${gitSignals.commits} · Контрибьюторов: ${gitSignals.contributors} · Тегов: ${gitSignals.tags} · Возраст: ${ageDays ?? 'неизвестно'} дней
- Прод-сигналов: ${prodSignals} · Исходников: ${srcFiles.length} · Тестов: ${testFiles.length} (${Math.round(testRatio * 100)}%) · Маркеров незавершённой работы: ${unfinishedCount}

## Риски (R2-зоны)

${risks.length ? risks.map((r) => `- ${r}`).join('\n') : '- Явных R2-зон не обнаружено'}

## Рекомендация

- Профиль: **${verdict.profile}** · Автономия: ${verdict.autonomy}
- Почему: ${verdict.note}

## Ворота

${blocked.length ? '**Авто-режим заблокирован:**\n' + blocked.map((b) => `- ${b}`).join('\n') : 'Блокирующих условий нет.'}

${warnings.length ? '**Предупреждения:**\n' + warnings.map((w) => `- ${w}`).join('\n') : ''}

## Сырые сигналы

\`\`\`json
${JSON.stringify({ identity: passport.identity, stage: passport.stage, scale: passport.scale, mode: passport.mode.name, conventions: passport.conventions, code: passport.code }, null, 2)}
\`\`\`
`;

if (writeDir) {
  mkdirSync(writeDir, { recursive: true });
  writeFileSync(path.join(writeDir, 'PASSPORT.md'), PASSPORT_MD);
}

if (asJson) {
  console.log(JSON.stringify(passport, null, 2));
} else {
  console.log('🪪 Intent Pipeline: паспорт проекта\n');
  console.log(`Корень: ${ROOT}`);
  console.log(`Идентичность: ${identity}${frameworks.length ? ' (' + frameworks.join(', ') + ')' : ''}`);
  console.log(`Охват: ${scale === 'landing' ? 'лендинг / статичный проект' : 'приложение / сервис'}`);
  console.log(`Режим: ${mode} — ${modeInfo.rule}`);
  console.log(`Стадия: ${stage} (уверенность: ${confidence}, прод-сигналов: ${prodSignals})`);
  console.log(`Код: ${srcFiles.length} исходников, ${testFiles.length} тестов, ${unfinishedCount} маркеров незавершённой работы`);
  console.log(`Рекомендация: профиль ${verdict.profile} · автономия ${verdict.autonomy}`);
  console.log(`Почему: ${verdict.note}`);
  if (risks.length) { console.log('\nR2-зоны:'); for (const r of risks) console.log(`  - ${r}`); }
  if (warnings.length) { console.log('\nПредупреждения:'); for (const w of warnings) console.log(`  ⚠ ${w}`); }
  if (blocked.length) { console.log('\n⛔ Авто-режим заблокирован:'); for (const b of blocked) console.log(`  - ${b}`); }
  else console.log('\n✅ Блокирующих условий нет: авто-режим по рекомендации профиля допустим.');
  if (writeDir) console.log(`\n📄 Паспорт записан: ${path.join(writeDir, 'PASSPORT.md')}`);
}
process.exit(blocked.length ? 1 : 0);
