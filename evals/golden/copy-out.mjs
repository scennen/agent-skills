#!/usr/bin/env node
/**
 * Copy-out тест автономности скиллов.
 * Для КАЖДОГО скилла коллекции:
 *   1. Копирует его папку во временный каталог вне репозитория.
 *   2. Проверяет, что все локальные ссылки в SKILL.md / README.md / references/ / examples/ разрешимы ВНУТРИ копии (ссылки за пределы папки — ошибка).
 *   3. Если в scripts/ есть файлы, которым известен флаг --selftest, запускает его в копии и ждёт exit 0.
 * Нулевая зависимость. Код возврата: 0 — все скиллы автономны; 1 — есть провалы.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SKILLS = path.join(ROOT, 'skills');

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

const mdFilesOf = (dir) => {
  const files = [];
  for (const rel of ['SKILL.md', 'README.md']) {
    const p = path.join(dir, rel);
    if (fs.existsSync(p)) files.push(p);
  }
  for (const sub of ['references', 'examples']) {
    const sd = path.join(dir, sub);
    if (!fs.existsSync(sd)) continue;
    for (const f of fs.readdirSync(sd)) if (f.endsWith('.md')) files.push(path.join(sd, f));
  }
  return files;
};

let failed = 0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-copy-out-'));
try {
  const skills = fs.readdirSync(SKILLS, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
  for (const skill of skills) {
    const problems = [];
    const copyDir = path.join(tmp, skill);
    fs.cpSync(path.join(SKILLS, skill), copyDir, { recursive: true });

    for (const md of mdFilesOf(copyDir)) {
      for (const link of localLinks(fs.readFileSync(md, 'utf-8'))) {
        const resolved = path.resolve(path.dirname(md), link);
        if (!resolved.startsWith(copyDir + path.sep)) {
          problems.push(`${path.basename(md)}: ссылка выходит за пределы скилла — ${link}`);
        } else if (!fs.existsSync(resolved)) {
          problems.push(`${path.basename(md)}: битая ссылка — ${link}`);
        }
      }
    }

    const scriptsDir = path.join(copyDir, 'scripts');
    if (fs.existsSync(scriptsDir)) {
      for (const f of fs.readdirSync(scriptsDir)) {
        if (!f.endsWith('.mjs')) continue;
        const p = path.join(scriptsDir, f);
        if (!/--selftest/.test(fs.readFileSync(p, 'utf-8'))) continue;
        const r = spawnSync(process.execPath, [p, '--selftest'], { cwd: copyDir, encoding: 'utf8', timeout: 60000 });
        if (r.status !== 0) problems.push(`${f} --selftest: exit ${r.status}: ${(r.stdout || '') + (r.stderr || '').trim().split('\n')[0]}`);
      }
    }

    if (problems.length) { failed++; console.error(`❌ ${skill}`); for (const p of problems) console.error(`   - ${p}`); }
  }
  console.log('');
  if (failed) { console.error(`⛔ COPY-OUT selftest: FAIL — ${failed} скиллов не автономны`); process.exit(1); }
  console.log(`COPY-OUT selftest: ok (${skills.length} скиллов автономны)`);
  process.exit(0);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
