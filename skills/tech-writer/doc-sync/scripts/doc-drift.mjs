#!/usr/bin/env node
/**
 * Doc Sync: дрейф документации против факта (zero-dep).
 *
 * Проверки для коллекции agent-skills:
 *  1. Каталог README.md: строка юнита → версия из frontmatter SKILL.md/PROMPT.md совпадает.
 *  2. У каждого юнита (профессии и подразделения) есть строка в каталоге README.md.
 *  3. Строка «N профессий и M подразделений» в README.md совпадает с фактическим числом.
 *  4. package.json version: секция есть в CHANGELOG.md и она первая (последняя запись).
 *  5. Ссылки [`skills/<путь>/`](skills/<путь>/) в каталоге ведут в существующие каталоги.
 *
 * Юнит — это профессия (`skills/<profession>/SKILL.md`) или подразделение
 * (`skills/<profession>/<sub>/PROMPT.md`). Каталоги references, scripts, data,
 * templates и examples юнитами не считаются.
 *
 * Ничего не изменяет. Коды возврата: 0 — дрейфа нет; 1 — дрейф найден; 2 — ошибка запуска.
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

// --- Факт: юниты (профессии и подразделения) и их версии ---
const skillsDir = path.join(ROOT, 'skills');
const RESERVED = new Set(['references', 'scripts', 'templates', 'examples', 'data']);

const units = new Map(); // fullName -> { dir, file, version }
const professions = [];
const subdivisions = [];

const readVersion = (file) => {
  if (!existsSync(file)) return null;
  const m = readFileSync(file, 'utf8').match(/^version:\s*(\d+\.\d+\.\d+[^\s]*)\s*$/m);
  return m ? m[1] : null;
};

const registerUnit = (fullName, dir, file) => {
  units.set(fullName, { dir, file, version: readVersion(file) });
};

if (existsSync(skillsDir)) {
  for (const d of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const professionDir = path.join(skillsDir, d.name);
    const skillFile = path.join(professionDir, 'SKILL.md');
    if (existsSync(skillFile)) {
      registerUnit(d.name, professionDir, skillFile);
      professions.push(d.name);
    }
    for (const s of readdirSync(professionDir, { withFileTypes: true })) {
      if (!s.isDirectory() || RESERVED.has(s.name)) continue;
      const subDir = path.join(professionDir, s.name);
      const promptFile = path.join(subDir, 'PROMPT.md');
      if (existsSync(promptFile)) {
        registerUnit(`${d.name}/${s.name}`, subDir, promptFile);
        subdivisions.push(`${d.name}/${s.name}`);
      }
    }
  }
}
professions.sort();
subdivisions.sort();

// --- README.md ---
const readmePath = path.join(ROOT, 'README.md');
const readText = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null);
const readme = readText(readmePath);
const catalog = new Map(); // path из ссылки -> версия из строки каталога
if (readme) {
  // Строка каталога: | **`name`** | `version` | описание | [`skills/<path>/`](skills/<path>/) |
  const row = /\|\s*\*\*`([a-z0-9-]+(?:\/[a-z0-9-]+)?)`\*\*[^|]*\|\s*`([^`]+)`\s*\|[^|]*\|\s*\[`(skills\/[a-z0-9/-]+)\/`\]/g;
  let m;
  while ((m = row.exec(readme)) !== null) catalog.set(m[3], m[2]);
} else {
  fail('no-readme', 'README.md не найден');
}

for (const [name, unit] of units) {
  const key = `skills/${name}`;
  const inCatalog = catalog.get(key);
  if (!inCatalog) fail('unit-not-in-catalog', `${key} есть в репозитории, но отсутствует в каталоге README.md`);
  else if (unit.version && inCatalog !== unit.version) fail('version-drift', `${name}: каталог ${inCatalog} ≠ frontmatter ${unit.version}`);
}
for (const key of catalog.keys()) {
  if (!units.has(key.replace(/^skills\//, ''))) fail('catalog-ghost', `${key} есть в каталоге, но такого юнита нет в skills/`);
}

// --- «N профессий и M подразделений» ---
if (readme) {
  const countMatch = readme.match(/(\d+)\s+професси[а-яё]*\s+и\s+(\d+)\s+подразделени[а-яё]*/i);
  if (countMatch) {
    if (Number(countMatch[1]) !== professions.length) fail('professions-count-drift', `README.md: «${countMatch[1]} профессий» ≠ фактически ${professions.length}`);
    if (Number(countMatch[2]) !== subdivisions.length) fail('subdivisions-count-drift', `README.md: «${countMatch[2]} подразделений» ≠ фактически ${subdivisions.length}`);
  } else {
    fail('units-count-missing', 'README.md: не найдена строка «N профессий и M подразделений»');
  }
}

// --- Ссылки на каталоги юнитов в README ---
if (readme) {
  const link = /\(skills\/([a-z0-9-]+(?:\/[a-z0-9-]+)?)\/\)/g;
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
const summary = {
  root: rel(ROOT),
  professions: professions.length,
  subdivisions: subdivisions.length,
  catalog: catalog.size,
  ok,
  findings
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log('📎 Doc Sync: дрейф документации против факта\n');
  console.log(`Корень: ${ROOT} · профессий: ${professions.length} · подразделений: ${subdivisions.length} · строк в каталоге: ${catalog.size}`);
  if (findings.length === 0) {
    console.log('\n✅ Дрейфа не найдено: каталог, счётчики, версии и CHANGELOG согласованы.');
  } else {
    for (const f of findings) console.log(`\n⛔ [${f.id}] ${f.detail}`);
    console.log('\n⛔ Документация разошлась с фактом. Исправьте до мержа.');
  }
}
process.exit(ok ? 0 : 1);
