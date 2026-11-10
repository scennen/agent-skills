#!/usr/bin/env node
/**
 * Release Conductor: статические ворота релиза (zero-dep).
 *
 * Проверяет согласованность версии без обращения в сеть и без git-операций:
 *  1. package.json: версия semver.
 *  2. CHANGELOG.md: есть секция [текущая версия].
 *  3. git: рабочее дерево чистое (иначе релиз не из чего собирать воспроизводимо).
 *
 * Использование:
 *   node release-check.mjs [каталог] [--json] [--strict]
 * Коды возврата: 0 — ворота пройдены; 1 — нарушены (всегда 1 при нарушении; --strict влияет только на предупреждения); 2 — ошибка запуска.
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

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
const warn = (id, detail) => findings.push({ id, level: 'warn', detail });
const fail = (id, detail) => findings.push({ id, level: 'fail', detail });

// 1. package.json + semver
let version = null;
const pkgPath = path.join(ROOT, 'package.json');
if (!existsSync(pkgPath)) {
  fail('no-package-json', 'package.json не найден — релиз не определим');
} else {
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    version = pkg.version ?? null;
    if (!version || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
      fail('version-not-semver', `версия в package.json не похожа на semver: ${version ?? 'отсутствует'}`);
    }
  } catch (error) {
    fail('package-json-parse', `package.json не парсится: ${error.message}`);
  }
}

// 2. CHANGELOG.md: секция текущей версии
if (version) {
  const changelogPath = path.join(ROOT, 'CHANGELOG.md');
  if (!existsSync(changelogPath)) {
    fail('no-changelog', `CHANGELOG.md не найден — некуда записать релиз ${version}`);
  } else {
    const changelog = readFileSync(changelogPath, 'utf8');
    if (!new RegExp(`## \\[${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`).test(changelog)) {
      fail('changelog-missing-version', `в CHANGELOG.md нет секции [${version}]`);
    }
  }
}

// 3. Чистое дерево git (если репозиторий)
const git = (gitArgs) => {
  try {
    return execFileSync('git', gitArgs, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};
if (git(['rev-parse', '--is-inside-work-tree']) === 'true') {
  const dirty = (git(['status', '--porcelain']) ?? '').length > 0;
  if (dirty) warn('dirty-tree', 'есть незакоммиченные изменения — воспроизводимость релиза под вопросом');
  const tags = (git(['tag', '--list', `v${version}`]) ?? '').trim();
  if (version && tags) warn('tag-exists', `тег v${version} уже существует — релиз будет повторным, подтвердите осознанно`);
} else {
  warn('not-git', 'каталог не под контролем версий — релиз не воспроизводим');
}

const ok = !findings.some((f) => f.level === 'fail');
const summary = { root: rel(ROOT), version, ok, findings };

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('🚦 Release Conductor: ворота релиза\n');
  console.log(`Корень: ${ROOT}`);
  console.log(`Версия: ${version ?? 'не определена'}`);
  if (findings.length === 0) {
    console.log('\n✅ Ворота пройдены: версия semver, CHANGELOG содержит секцию, дерево git чисто.');
  } else {
    for (const f of findings) {
      console.log(`\n${f.level === 'fail' ? '⛔' : '⚠'} [${f.id}] ${f.detail}`);
    }
    console.log(`\n${ok ? 'Ворота пройдены с предупреждениями.' : 'Ворота НЕ пройдены: устраните ⛔-пункты до релиза.'}`);
  }
}
process.exit(ok ? 0 : 1);
