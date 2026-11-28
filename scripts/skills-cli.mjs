#!/usr/bin/env node
/**
 * agent-skills CLI — установка скиллов коллекции в ИИ-среду разработки.
 *
 * Команды:
 *   agent-skills list                          — каталог скиллов (имя, версия, описание)
 *   agent-skills install <skill...>            — установить скиллы
 *   agent-skills install --all                 — установить все
 *     флаги: --ide gemini|claude|cursor|windsurf|codex|local   (по умолчанию: авто-детект)
 *            --target <dir>                     — установить в произвольный каталог
 *            --force                            — перезаписать существующий скилл
 *   agent-skills doctor <skill> [--dir <dir>]  — проверить установленный скилл (ссылки + --selftest)
 *   agent-skills --selftest                    — смоук-тест самого CLI (установка в tmp)
 *   agent-skills help
 *
 * Нулевая зависимость. Код возврата: 0 — ок; 1 — ошибка; 2 — ошибка использования.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = path.join(ROOT, 'skills');

const IDE_DIRS = {
  gemini:   () => path.join(os.homedir(), '.gemini', 'config', 'skills'),
  claude:   () => path.join(os.homedir(), '.claude', 'skills'),
  cursor:   () => path.join(process.cwd(), '.cursor', 'rules'),
  windsurf: () => path.join(process.cwd(), '.windsurf', 'rules'),
  codex:    () => path.join(process.cwd(), '.agent', 'skills'),
  local:    () => path.join(process.cwd(), '.agent', 'skills'),
};

const die = (msg, code = 1) => { console.error(`❌ ${msg}`); process.exit(code); };
const listSkills = () => fs.readdirSync(SKILLS, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(path.join(SKILLS, d.name, 'SKILL.md')))
  .map(d => d.name).sort();

const frontmatterOf = (skill) => {
  const raw = fs.readFileSync(path.join(SKILLS, skill, 'SKILL.md'), 'utf-8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = m ? m[1] : '';
  const version = (fm.match(/^version:\s*([^\s]+)/m) || [])[1] || '?';
  const desc = (fm.match(/description:\s*>-?\s*\n([\s\S]*?)(?:\n[a-z]|$)/) || [])[1] || '';
  const short = desc.split('\n').map(s => s.trim()).filter(Boolean).join(' ').slice(0, 110);
  return { version, short };
};

const copySkill = (skill, dest, force) => {
  const src = path.join(SKILLS, skill);
  const target = path.join(dest, skill);
  if (fs.existsSync(target)) {
    if (!force) return { skill, ok: false, msg: `уже установлен (${target}); используйте --force для перезаписи` };
    fs.rmSync(target, { recursive: true, force: true });
  }
  fs.cpSync(src, target, { recursive: true });
  return { skill, ok: true, msg: target };
};

const cmdList = () => {
  for (const skill of listSkills()) {
    const { version, short } = frontmatterOf(skill);
    console.log(`${skill.padEnd(20)} ${version.padEnd(8)} ${short}`);
  }
};

const cmdInstall = (args) => {
  const flags = parseFlags(args);
  const skills = flags.all ? listSkills() : flags.positional;
  if (!skills.length) die('Укажите хотя бы один скилл или --all. См. agent-skills help', 2);
  for (const s of skills) if (!listSkills().includes(s)) die(`Неизвестный скилл «${s}». См. agent-skills list`, 2);
  const dest = flags.target
    ? path.resolve(flags.target)
    : flags.ide
      ? IDE_DIRS[flags.ide]?.() ?? die(`Неизвестная среда «${flags.ide}» (gemini|claude|cursor|windsurf|codex|local)`, 2)
      : autoDetectDir();
  fs.mkdirSync(dest, { recursive: true });
  let failed = 0;
  for (const skill of skills) {
    const r = copySkill(skill, dest, flags.force);
    console.log(`${r.ok ? '✅' : '⏭️ '} ${r.msg}`);
    if (!r.ok) failed++;
  }
  console.log(`\nГотово: ${skills.length - failed}/${skills.length} скиллов → ${dest}`);
  if (failed) process.exit(1);
};

const autoDetectDir = () => {
  for (const ide of ['gemini', 'claude']) {
    const dir = IDE_DIRS[ide]();
    if (fs.existsSync(path.dirname(path.dirname(dir))) || fs.existsSync(dir)) { console.log(`Авто-детект: среда «${ide}» (${dir})\n`); return dir; }
  }
  const local = IDE_DIRS.local();
  console.log(`Среда не найдена — устанавливаю в проект: ${local} (переопределите --ide или --target)\n`);
  return local;
};

const parseFlags = (args) => {
  const out = { positional: [], target: null, ide: null, force: false, all: false, dir: null };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--force') out.force = true;
    else if (a === '--all') out.all = true;
    else if (a === '--target') out.target = args[++i];
    else if (a === '--ide') out.ide = args[++i];
    else if (a === '--dir') out.dir = args[++i];
    else if (a.startsWith('--')) die(`Неизвестный флаг ${a}`, 2);
    else out.positional.push(a);
  }
  return out;
};

const cmdDoctor = (args) => {
  const flags = parseFlags(args);
  const skill = flags.positional[0];
  if (!skill) die('Укажите скилл: agent-skills doctor <skill> [--dir <dir>]', 2);
  const base = flags.dir ? path.resolve(flags.dir) : null;
  const dir = base ? path.join(base, skill) : [IDE_DIRS.gemini(), IDE_DIRS.claude(), IDE_DIRS.local()].map(d => path.join(d, skill)).find(fs.existsSync);
  if (!dir || !fs.existsSync(dir)) die(`Скилл «${skill}» не найден. Укажите --dir <каталог установки>.`, 2);
  console.log(`Проверяю ${dir}\n`);
  let failed = 0;
  const links = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  const scan = (md) => { let m; const src = fs.readFileSync(md, 'utf-8'); while ((m = re.exec(src))) { const t = m[1]; if (/^(https?:|#|mailto:)/.test(t)) continue; const clean = t.split('#')[0].split('?')[0]; if (clean) links.push([path.dirname(md), clean]); } };
  for (const rel of ['SKILL.md', 'README.md']) { const p = path.join(dir, rel); if (fs.existsSync(p)) scan(p); }
  for (const sub of ['references', 'examples']) { const sd = path.join(dir, sub); if (!fs.existsSync(sd)) continue; for (const f of fs.readdirSync(sd)) if (f.endsWith('.md')) scan(path.join(sd, f)); }
  for (const [baseDir, link] of links) {
    const r = path.resolve(baseDir, link);
    if (!r.startsWith(dir + path.sep) || !fs.existsSync(r)) { console.error(`❌ битая/внешняя ссылка: ${link} (из ${path.relative(dir, baseDir) || '.'})`); failed++; }
  }
  const scriptsDir = path.join(dir, 'scripts');
  if (fs.existsSync(scriptsDir)) for (const f of fs.readdirSync(scriptsDir)) {
    if (!f.endsWith('.mjs')) continue;
    const p = path.join(scriptsDir, f);
    if (!/--selftest/.test(fs.readFileSync(p, 'utf-8'))) continue;
    const r = spawnSync(process.execPath, [p, '--selftest'], { cwd: dir, encoding: 'utf8', timeout: 60000 });
    console.log(`${r.status === 0 ? '✅' : '❌'} ${f} --selftest → exit ${r.status}`);
    if (r.status !== 0) failed++;
  }
  console.log(failed ? `\n⛔ Врач нашёл проблем: ${failed}` : '\n✅ Скилл целостен и автономен.');
  process.exit(failed ? 1 : 0);
};

const selftest = () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-cli-'));
  try {
    const before = listSkills().length;
    if (before < 1) die('каталог skills/ пуст');
    const dest = path.join(tmp, 'skills-out');
    copySkill('test-craft', dest, false);
    const copied = path.join(dest, 'test-craft', 'SKILL.md');
    if (!fs.existsSync(copied)) die('test-craft не скопировался');
    if (!fs.readFileSync(copied, 'utf-8').includes('name: test-craft')) die('frontmatter после копирования искажён');
    const fm = frontmatterOf('test-craft');
    if (!/^\d+\.\d+\.\d+/.test(fm.version)) die('не удалось прочитать версию');
    console.log(`SKILLS-CLI selftest: ok (${before} скиллов в каталоге, копирование и frontmatter проверены)`);
    process.exit(0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

const HELP = `agent-skills — установщик скиллов коллекции agent-skills

  list                                   каталог скиллов
  install <skill...> [--ide gemini|claude|cursor|windsurf|codex|local] [--target <dir>] [--force]
  install --all [те же флаги]            установить все скиллы
  doctor <skill> [--dir <dir>]           проверить установленный скилл (ссылки + selftest)
  --selftest                             смоук-тест CLI
  help                                   эта справка
`;

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'list': cmdList(); break;
  case 'install': cmdInstall(rest); break;
  case 'doctor': cmdDoctor(rest); break;
  case '--selftest': selftest(); break;
  case 'help': case undefined: console.log(HELP); break;
  default: die(`Неизвестная команда «${cmd}». См. agent-skills help`, 2);
}
