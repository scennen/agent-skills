#!/usr/bin/env node
/**
 * Doc Sync: дрейф документации против факта (zero-dep).
 *
 * Проверки для коллекции agent-skills:
 *  1. Каталог README.md: строка скилла → версия из frontmatter SKILL.md совпадает.
 *  2. У каждого skills/<name>/SKILL.md есть строка в каталоге README.md.
 *  3. Строка «# N скиллов» в README.md совпадает с фактическим числом каталогов skills/.
 *  4. package.json version: секция есть в CHANGELOG.md и она первая (последняя запись).
 *  5. Ссылки [`skills/<name>/`](skills/<name>/) в каталоге ведут в существующие каталоги.
 *
 * Ничего не изменяет. Коды возврата: 0 — дрейфа нет; 1 — дрейф найден; 2 — ошибка запуска.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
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

// --- Факт: скиллы и их версии ---
const skillsDir = path.join(ROOT, 'skills');
const skillNames = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
  : [];
const frontmatterVersion = (name) => {
  const f = path.join(skillsDir, name, 'SKILL.md');
  if (!existsSync(f)) return null;
  const m = readFileSync(f, 'utf8').match(/^version:\s*(\d+\.\d+\.\d+[^\s]*)\s*$/m);
  return m ? m[1] : null;
};

// --- README.md ---
const readmePath = path.join(ROOT, 'README.md');
const readText = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null);
const readme = readText(readmePath);
const catalog = new Map(); // name -> version из строки каталога
if (readme) {
  const row = /\|\s*\*\*`([a-z0-9-]+)`\*\*[^|]*\|\s*`([^`]+)`\s*\|/g;
  let m;
  while ((m = row.exec(readme)) !== null) catalog.set(m[1], m[2]);
} else {
  fail('no-readme', 'README.md не найден');
}

for (const name of skillNames) {
  const actual = frontmatterVersion(name);
  const inCatalog = catalog.get(name);
  if (!inCatalog) fail('skill-not-in-catalog', `skills/${name} есть в репозитории, но отсутствует в каталоге README.md`);
  else if (actual && inCatalog !== actual) fail('version-drift', `${name}: каталог ${inCatalog} ≠ frontmatter ${actual}`);
}
for (const name of catalog.keys()) {
  if (!skillNames.includes(name)) fail('catalog-ghost', `${name} есть в каталоге, но каталог skills/${name} не существует`);
}

// --- «# N скиллов» ---
const countMatch = readme?.match(/#\s*(\d+)\s*скилл/i);
if (countMatch) {
  if (Number(countMatch[1]) !== skillNames.length) fail('skills-count-drift', `README.md: «# ${countMatch[1]} скиллов» ≠ фактически ${skillNames.length}`);
} else if (readme) {
  fail('skills-count-missing', 'README.md: не найдена строка «# N скиллов»');
}

// --- Ссылки на каталоги скиллов в README ---
if (readme) {
  const link = /\(skills\/([a-z0-9-]+)\/\)/g;
  let m;
  while ((m = link.exec(readme)) !== null) {
    if (!existsSync(path.join(skillsDir, m[1]))) fail('dead-link', `README.md: ссылка на несуществующий skills/${m[1]}/`);
  }
}

// --- package.json ↔ CHANGELOG.md ---
const pkg = (() => {
  const p = path.join(ROOT, 'package.json');
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
  } catch {
    return null;
  }
})();
const changelogPath = path.join(ROOT, 'CHANGELOG.md');
const changelog = readText(changelogPath);
if (pkg?.version) {
  if (!changelog) {
    fail('no-changelog', 'CHANGELOG.md не найден');
  } else {
    const section = new RegExp(`^## \\[${pkg.version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`, 'm');
    if (!section.test(changelog)) fail('changelog-missing-current', `CHANGELOG.md: нет секции [${pkg.version}]`);
    const first = changelog.match(/^## \[([^\]]+)\]/m);
    if (first && first[1] !== pkg.version) fail('changelog-not-latest', `первая запись CHANGELOG.md — [${first[1]}], а package.json — ${pkg.version}`);
  }
} else {
  fail('no-package-version', 'package.json: версия не определена или файл не парсится');
}

const ok = !findings.some((f) => f.level === 'fail');
const summary = { root: rel(ROOT), skills: skillNames.length, catalog: catalog.size, ok, findings };

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('📎 Doc Sync: дрейф документации против факта\n');
  console.log(`Корень: ${ROOT} · скиллов: ${skillNames.length} · строк в каталоге: ${catalog.size}`);
  if (findings.length === 0) {
    console.log('\n✅ Дрейфа не найдено: каталог, счётчик скиллов, версии и CHANGELOG согласованы.');
  } else {
    for (const f of findings) console.log(`\n⛔ [${f.id}] ${f.detail}`);
    console.log('\n⛔ Документация разошлась с фактом. Исправьте до мержа.');
  }
}
process.exit(ok ? 0 : 1);
