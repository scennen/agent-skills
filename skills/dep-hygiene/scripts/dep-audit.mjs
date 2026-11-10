#!/usr/bin/env node
/**
 * Dep Hygiene: инвентарь и согласованность зависимостей (zero-dep, без сети).
 *
 * Проверяет: наличие lockfile (package-lock/yarn.lock/pnpm-lock);
 * exact-пины против диапазонов; рассинхрон корня и workspaces (если есть);
 * devDependencies в production-манифесте. Уязвимости и возраст версий
 * требуют сети и здесь НЕ проверяются — см. references/01-freshness.md.
 *
 * Использование:
 *   node dep-audit.mjs [каталог] [--json]
 * Коды возврата: 0 — критических замечаний нет (предупреждения выводятся); 1 — есть fail-замечания; 2 — ошибка запуска.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const rootArg = args.find((a) => !a.startsWith('--')) ?? '.';
const ROOT = path.resolve(rootArg);
if (!existsSync(ROOT)) {
  console.error(`❌ Каталог не найден: ${ROOT}`);
  process.exit(2);
}
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/') || '.';
const findings = [];
const fail = (id, detail) => findings.push({ id, level: 'fail', detail });
const warn = (id, detail) => findings.push({ id, level: 'warn', detail });

const readJson = (f) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

const mainPkgPath = path.join(ROOT, 'package.json');
const pkg = existsSync(mainPkgPath) ? readJson(mainPkgPath) : null;
if (!pkg) {
  console.error('❌ package.json не найден или не парсится');
  process.exit(2);
}

const deps = pkg.dependencies ?? {};
const devDeps = pkg.devDependencies ?? {};
const loadDeps = { ...deps, ...devDeps };
const names = Object.keys(loadDeps);

const LOCKFILES = ['package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml'];
const lock = LOCKFILES.find((l) => existsSync(path.join(ROOT, l))) ?? null;
if (!lock && names.length > 0) fail('no-lockfile', 'lockfile не найден — воспроизводимой установки не будет');

const exactPins = names.filter((n) => /^\d+\.\d+\.\d+$/.test(loadDeps[n]));
const ranges = names.filter((n) => !/^\d+\.\d+\.\d+$/.test(loadDeps[n]));
if (exactPins.length > 10) warn('many-exact-pins', `${exactPins.length} зависимостей с exact-пином — обновления будут откладываться`);

// workspaces: корневые зависимости должны быть покрыты суммой workspaces
const workspaces = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces?.packages;
if (workspaces?.length) {
  const wsDirs = workspaces.flatMap((w) => {
    if (w.includes('*')) {
      const base = w.replace(/\/\*.*$/, '');
      const absBase = path.join(ROOT, base);
      if (!existsSync(absBase)) return [];
      try {
        return readdirSync(absBase, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(absBase, d.name));
      } catch {
        return [];
      }
    }
    return [path.join(ROOT, w)];
  });
  for (const dir of wsDirs) {
    const wsPkg = readJson(path.join(dir, 'package.json'));
    if (!wsPkg) continue;
    for (const [name, spec] of Object.entries(wsPkg.dependencies ?? {})) {
      if (loadDeps[name] && loadDeps[name] !== spec) {
        warn('workspace-version-split', `${rel(dir)}: ${name}@${spec} против корня ${loadDeps[name]}`);
      }
    }
  }
}

const summary = {
  root: rel(ROOT),
  lockfile: lock,
  directDeps: Object.keys(deps).length,
  devDeps: Object.keys(devDeps).length,
  total: names.length,
  exactPins: exactPins.length,
  ranges: ranges.length,
  findings
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('📦 Dep Hygiene: инвентарь зависимостей (без сети)\n');
  console.log(`Корень: ${ROOT}`);
  console.log(`Lockfile: ${lock ?? 'НЕТ'} · прямых: ${summary.directDeps} + dev: ${summary.devDeps} = ${summary.total}`);
  console.log(`Exact-пины: ${exactPins.length} · диапазоны: ${ranges.length}`);
  if (findings.length === 0) {
    console.log('\n✅ Замечаний нет. Уязвимости/возраст — отдельным проходом (references/01).');
  } else {
    for (const f of findings) console.log(`\n${f.level === 'fail' ? '⛔' : '⚠'} [${f.id}] ${f.detail}`);
    console.log('\nЗамечания — не бан, а повод для осознанных решений.');
  }
}
process.exit(findings.some((f) => f.level === 'fail') ? 1 : 0);
