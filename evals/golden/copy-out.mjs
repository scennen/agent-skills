#!/usr/bin/env node
/**
 * Copy-out тест переносимости скиллов.
 *   1. Копирует репозиторий коллекции во временный каталог вне рабочей папки.
 *   2. Для КАЖДОЙ профессии и её подразделений проверяет, что все локальные
 *      ссылки в SKILL.md, PROMPT.md, README.md, references/ и examples/
 *      разрешимы ВНУТРИ копии репозитория. Обрыв и выход за копию — ошибка.
 *   3. Если в scripts/ есть файлы с флагом --selftest, запускает их
 *      в копии и ждёт exit 0.
 * Нулевая зависимость. Код возврата: 0 — копия переносима; 1 — есть провалы.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SKILLS = path.join(ROOT, 'skills');
const RESERVED = new Set(['references', 'scripts', 'templates', 'examples', 'data']);
const SKIP = new Set(['.git', 'node_modules', 'out', '.opencode']);

const localLinks = (content) => {
  const out = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    const t = m[1];
    if (/^(https?:|#|mailto:)/.test(t)) continue;
    const clean = t.split('#')[0].split('?')[0];
    if (clean) out.push(clean);
  }
  return out;
};

const walk = (dir) => {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
};

const unitsOf = (professionDir) => {
  const units = [];
  if (fs.existsSync(path.join(professionDir, 'SKILL.md'))) units.push(professionDir);
  for (const s of fs.readdirSync(professionDir, { withFileTypes: true })) {
    if (!s.isDirectory() || RESERVED.has(s.name)) continue;
    const subDir = path.join(professionDir, s.name);
    if (fs.existsSync(path.join(subDir, 'PROMPT.md'))) units.push(subDir);
  }
  return units;
};

let failed = 0;
let checkedUnits = 0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-copy-out-'));
try {
  const copyRoot = path.join(tmp, 'repo');
  fs.cpSync(ROOT, copyRoot, {
    recursive: true,
    filter: (src) => !SKIP.has(path.basename(src))
  });

  const professions = fs.readdirSync(path.join(copyRoot, 'skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(copyRoot, 'skills', d.name, 'SKILL.md')))
    .map((d) => d.name)
    .sort();

  for (const profession of professions) {
    const problems = [];
    const professionDir = path.join(copyRoot, 'skills', profession);

    for (const unitDir of unitsOf(professionDir)) {
      checkedUnits++;
      for (const md of walk(unitDir).filter((f) => f.endsWith('.md'))) {
        for (const link of localLinks(fs.readFileSync(md, 'utf-8'))) {
          const resolved = path.resolve(path.dirname(md), link);
          if (!resolved.startsWith(copyRoot + path.sep)) {
            problems.push(`${path.relative(copyRoot, md)}: ссылка выходит за пределы копии — ${link}`);
          } else if (!fs.existsSync(resolved)) {
            problems.push(`${path.relative(copyRoot, md)}: битая ссылка — ${link}`);
          }
        }
      }
    }

    for (const script of walk(professionDir).filter((f) => f.endsWith('.mjs'))) {
      if (!/--selftest/.test(fs.readFileSync(script, 'utf-8'))) continue;
      const r = spawnSync(process.execPath, [script, '--selftest'], { cwd: copyRoot, encoding: 'utf8', timeout: 60000 });
      if (r.status !== 0) problems.push(`${path.relative(copyRoot, script)} --selftest: exit ${r.status}: ${(r.stdout || '') + (r.stderr || '')}`.trim().split('\n')[0]);
    }

    if (problems.length) { failed++; console.error(`❌ ${profession}`); for (const p of problems) console.error(`   - ${p}`); }
  }
  console.log('');
  if (failed) { console.error(`⛔ COPY-OUT selftest: FAIL — ${failed} профессий не переносимы`); process.exit(1); }
  console.log(`COPY-OUT selftest: ok (${professions.length} профессий, ${checkedUnits} юнитов переносимы)`);
  process.exit(0);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
