#!/usr/bin/env node
/**
 * agent-skills CLI — установка скиллов коллекции в ИИ-среду разработки.
 *
 * Команды:
 *   agent-skills list                          — каталог скиллов (имя, версия, описание)
 *   agent-skills agents                        — list EGM subagents
 *   agent-skills install <skill...>            — install skills (use --with-agents to include subagents)
 *   agent-skills install --all                 — install all
 *   agent-skills install-agents <agent...>     — install EGM subagents (--all for all)
 *   agent-skills export-plugin [--target <dir>] — build an Antigravity plugin bundle (skills + agents + rules)
 *     флаги: --ide gemini|claude|cursor|windsurf|codex|local   (по умолчанию: авто-детект)
 *            --target <dir>                     — установить в произвольный каталог
 *            --force                            — overwrite existing skill or subagent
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
const AGENTS = path.join(ROOT, 'agents');

const IDE_DIRS = {
  gemini:   () => path.join(os.homedir(), '.gemini', 'config', 'skills'),
  claude:   () => path.join(os.homedir(), '.claude', 'skills'),
  cursor:   () => path.join(process.cwd(), '.cursor', 'rules'),
  windsurf: () => path.join(process.cwd(), '.windsurf', 'rules'),
  codex:    () => path.join(process.cwd(), '.agent', 'skills'),
  local:    () => path.join(process.cwd(), '.agent', 'skills'),
};

const AGENT_IDE_DIRS = {
  gemini:   () => path.join(os.homedir(), '.gemini', 'config', 'agents'),
  claude:   () => path.join(os.homedir(), '.claude', 'agents'),
  cursor:   () => path.join(process.cwd(), '.cursor', 'agents'),
  windsurf: () => path.join(process.cwd(), '.windsurf', 'agents'),
  codex:    () => path.join(process.cwd(), '.agent', 'agents'),
  local:    () => path.join(process.cwd(), '.agent', 'agents'),
};

const die = (msg, code = 1) => { console.error(`❌ ${msg}`); process.exit(code); };
const RESERVED = new Set(['references', 'scripts', 'templates', 'examples', 'data']);

const listSkills = () => {
  const out = [];
  for (const d of fs.readdirSync(SKILLS, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const professionDir = path.join(SKILLS, d.name);
    if (fs.existsSync(path.join(professionDir, 'SKILL.md'))) out.push(d.name);
    for (const s of fs.readdirSync(professionDir, { withFileTypes: true })) {
      if (!s.isDirectory() || RESERVED.has(s.name)) continue;
      if (fs.existsSync(path.join(professionDir, s.name, 'PROMPT.md'))) out.push(`${d.name}/${s.name}`);
    }
  }
  return out.sort();
};

const unitDir = (unit) => path.join(SKILLS, unit);
const unitFile = (dir) => fs.existsSync(path.join(dir, 'SKILL.md')) ? 'SKILL.md' : 'PROMPT.md';

const frontmatterOf = (unit) => {
  const dir = unitDir(unit);
  const raw = fs.readFileSync(path.join(dir, unitFile(dir)), 'utf-8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = m ? m[1] : '';
  const version = (fm.match(/^version:\s*([^\s]+)/m) || [])[1] || '?';
  const desc = (fm.match(/description:\s*>-?\s*\n([\s\S]*?)(?:\n[a-z]|$)/) || [])[1] || '';
  const short = desc.split('\n').map(s => s.trim()).filter(Boolean).join(' ').slice(0, 110);
  return { version, short };
};

const copySkill = (unit, dest, force) => {
  const profession = unit.split('/')[0];
  const src = path.join(SKILLS, profession);
  const target = path.join(dest, profession);
  if (fs.existsSync(target)) {
    if (!force) return { skill: unit, ok: false, msg: `уже установлен (${target}); используйте --force для перезаписи` };
    fs.rmSync(target, { recursive: true, force: true });
  }
  fs.cpSync(src, target, { recursive: true });
  return { skill: unit, ok: true, msg: `${unit} → ${target}` };
};

const listAgents = () => {
  if (!fs.existsSync(AGENTS)) return [];
  return fs.readdirSync(AGENTS, { withFileTypes: true })
    .filter(d => d.isFile() && d.name.endsWith('.md') && d.name !== 'README.md')
    .map(d => d.name.replace(/\.md$/, ''))
    .sort();
};

const agentMeta = (name) => {
  const raw = fs.readFileSync(path.join(AGENTS, `${name}.md`), 'utf-8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = m ? m[1] : '';
  const role = (fm.match(/^role:\s*(.+)$/m) || [])[1]?.trim() || '?';
  const egmRole = (fm.match(/^egm_role:\s*([^\s]+)/m) || [])[1] || '?';
  const mode = (fm.match(/^mode:\s*([^\s]+)/m) || [])[1] || '?';
  const desc = (fm.match(/description:\s*>-?\s*\n([\s\S]*?)(?:\n[a-z_-]+:|$)/) || [])[1] || '';
  const short = desc.split('\n').map(s => s.trim()).filter(Boolean).join(' ').slice(0, 90);
  return { role, egmRole, mode, short };
};

const copyAgent = (name, dest, force) => {
  const src = path.join(AGENTS, `${name}.md`);
  const target = path.join(dest, `${name}.md`);
  if (fs.existsSync(target) && !force) {
    return { agent: name, ok: false, msg: `already installed (${target}); pass --force to overwrite` };
  }
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(src, target);
  return { agent: name, ok: true, msg: `${name} → ${target}` };
};

const exportPlugin = (dest, name, force) => {
  if (fs.existsSync(dest)) {
    if (!force) die(`Plugin directory already exists (${dest}); pass --force to overwrite`, 1);
    fs.rmSync(dest, { recursive: true, force: true });
  }
  fs.mkdirSync(path.join(dest, 'skills'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'agents'), { recursive: true });
  fs.mkdirSync(path.join(dest, 'rules'), { recursive: true });

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  const manifest = {
    name,
    displayName: 'Agent Skills Collection (EGM)',
    version: pkg.version || '2.5.0',
    description: 'Professional coding agent skills (12 professions, 31 subdivisions) and Elephant-Goldfish (EGM) subagents.',
    suggestedPrompts: [
      'Guide this feature from idea to slice plan with pipeline/intent and EGM Goldfish spec review',
      'Run independent pre-release code review and security audit in parallel',
      'Build a landing page or SaaS dashboard following the Craft Floor bar'
    ]
  };
  fs.writeFileSync(path.join(dest, 'plugin.json'), JSON.stringify(manifest, null, 2) + '\n');

  const rootAgentsMd = path.join(ROOT, 'AGENTS.md');
  if (fs.existsSync(rootAgentsMd)) {
    fs.copyFileSync(rootAgentsMd, path.join(dest, 'rules', 'AGENTS.md'));
  }
  for (const docName of ['LICENSE', 'THIRD-PARTY-NOTICES.md']) {
    const docPath = path.join(ROOT, docName);
    if (fs.existsSync(docPath)) fs.copyFileSync(docPath, path.join(dest, docName));
  }

  for (const d of fs.readdirSync(SKILLS, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    fs.cpSync(path.join(SKILLS, d.name), path.join(dest, 'skills', d.name), { recursive: true });
  }
  for (const a of listAgents()) {
    fs.copyFileSync(path.join(AGENTS, `${a}.md`), path.join(dest, 'agents', `${a}.md`));
  }
  return { dest, skills: listSkills().length, agents: listAgents().length };
};

const cmdAgents = () => {
  for (const name of listAgents()) {
    const { egmRole, mode, role, short } = agentMeta(name);
    console.log(`${name.padEnd(18)} ${egmRole.padEnd(10)} ${mode.padEnd(16)} ${role.padEnd(28)} ${short}`);
  }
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
  if (flags.withAgents) {
    const agentsDest = path.join(path.dirname(dest), 'agents');
    for (const a of listAgents()) {
      const r = copyAgent(a, agentsDest, flags.force);
      console.log(`${r.ok ? '✅' : '⏭️ '} agent:${r.msg}`);
      if (!r.ok) failed++;
    }
  }
  console.log(`\nГотово: ${skills.length - failed}/${skills.length} скиллов → ${dest}`);
  if (failed) process.exit(1);
};

const cmdInstallAgents = (args) => {
  const flags = parseFlags(args);
  const agents = flags.all ? listAgents() : flags.positional;
  if (!agents.length) die('Specify at least one subagent or --all. Run: agent-skills agents', 2);
  const available = listAgents();
  for (const a of agents) if (!available.includes(a)) die(`Unknown subagent "${a}". Run: agent-skills agents`, 2);
  const dest = flags.target
    ? path.resolve(flags.target)
    : flags.ide
      ? AGENT_IDE_DIRS[flags.ide]?.() ?? die(`Unknown runtime "${flags.ide}" (gemini|claude|cursor|windsurf|codex|local)`, 2)
      : path.join(path.dirname(autoDetectDir()), 'agents');
  fs.mkdirSync(dest, { recursive: true });
  let failed = 0;
  for (const a of agents) {
    const r = copyAgent(a, dest, flags.force);
    console.log(`${r.ok ? '✅' : '⏭️ '} ${r.msg}`);
    if (!r.ok) failed++;
  }
  console.log(`\nDone: ${agents.length - failed}/${agents.length} subagents → ${dest}`);
  if (failed) process.exit(1);
};

const cmdExportPlugin = (args) => {
  const flags = parseFlags(args);
  const name = flags.name || 'agent-skills';
  const dest = flags.target
    ? path.resolve(flags.target)
    : path.join(process.cwd(), '.agent', 'plugins', name);
  const res = exportPlugin(dest, name, flags.force);
  console.log(`✅ Antigravity plugin exported: ${res.dest}`);
  console.log(`   Skills: ${res.skills}, subagents: ${res.agents}, rules: rules/AGENTS.md`);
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
  const out = { positional: [], target: null, ide: null, force: false, all: false, withAgents: false, name: null, dir: null };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--force') out.force = true;
    else if (a === '--all') out.all = true;
    else if (a === '--with-agents') out.withAgents = true;
    else if (a === '--target') out.target = args[++i];
    else if (a === '--ide') out.ide = args[++i];
    else if (a === '--name') out.name = args[++i];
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
  const candidates = [IDE_DIRS.gemini(), IDE_DIRS.claude(), IDE_DIRS.local()].map(d => path.join(d, skill));
  const dir = base ? path.join(base, skill) : candidates.find(fs.existsSync);
  if (!dir || !fs.existsSync(dir)) die(`Скилл «${skill}» не найден. Укажите --dir <каталог установки>.`, 2);
  const root = skill.includes('/') ? path.dirname(dir) : dir;
  console.log(`Проверяю ${dir}\n`);
  let failed = 0;
  const links = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  const scan = (md) => { let m; const src = fs.readFileSync(md, 'utf-8'); while ((m = re.exec(src))) { const t = m[1]; if (/^(https?:|#|mailto:)/.test(t)) continue; const clean = t.split('#')[0].split('?')[0]; if (clean) links.push([path.dirname(md), clean]); } };
  for (const rel of ['SKILL.md', 'PROMPT.md', 'README.md']) { const p = path.join(dir, rel); if (fs.existsSync(p)) scan(p); }
  for (const sub of ['references', 'examples']) { const sd = path.join(dir, sub); if (!fs.existsSync(sd)) continue; for (const f of fs.readdirSync(sd)) if (f.endsWith('.md')) scan(path.join(sd, f)); }
  for (const [baseDir, link] of links) {
    const r = path.resolve(baseDir, link);
    if (!r.startsWith(root + path.sep) || !fs.existsSync(r)) { console.error(`❌ битая/внешняя ссылка: ${link} (из ${path.relative(dir, baseDir) || '.'})`); failed++; }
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
    copySkill('qa-engineer/testing', dest, false);
    const copied = path.join(dest, 'qa-engineer', 'testing', 'PROMPT.md');
    if (!fs.existsSync(copied)) die('qa-engineer/testing не скопировался');
    if (!fs.readFileSync(copied, 'utf-8').includes('name: testing')) die('frontmatter после копирования искажён');
    const fm = frontmatterOf('qa-engineer/testing');
    if (!/^\d+\.\d+\.\d+/.test(fm.version)) die('не удалось прочитать версию');

    const agentsCount = listAgents().length;
    if (agentsCount < 7) die(`expected >= 7 subagents, found ${agentsCount}`);
    const agentsDest = path.join(tmp, 'agents-out');
    copyAgent('doubt-critic', agentsDest, false);
    if (!fs.existsSync(path.join(agentsDest, 'doubt-critic.md'))) die('doubt-critic failed to copy');

    const pluginDest = path.join(tmp, 'plugin-out');
    exportPlugin(pluginDest, 'agent-skills', false);
    for (const reqFile of ['plugin.json', 'rules/AGENTS.md', 'THIRD-PARTY-NOTICES.md', 'agents/doubt-critic.md', 'skills/pipeline/SKILL.md']) {
      if (!fs.existsSync(path.join(pluginDest, reqFile))) die(`plugin bundle missing ${reqFile}`);
    }

    console.log(`SKILLS-CLI selftest: ok (${before} skills, ${agentsCount} subagents, plugin verified)`);
    process.exit(0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

const HELP = `agent-skills — installer for skills and EGM subagents

  list                                   list skills catalog
  agents                                 list EGM subagents
  install <unit...> [--ide ...] [--target <dir>] [--with-agents] [--force]
  install --all [same flags]             install all skills (by profession)
  install-agents <agent...> [--all] [--ide ...] [--target <dir>] [--force]
  export-plugin [--target <dir>] [--name <id>] [--force]
  doctor <unit> [--dir <dir>]            check installed skill (links + selftest)
  --selftest                             run CLI smoke test
  help                                   show this help
`;

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'list': cmdList(); break;
  case 'agents': cmdAgents(); break;
  case 'install': cmdInstall(rest); break;
  case 'install-agents': cmdInstallAgents(rest); break;
  case 'export-plugin': cmdExportPlugin(rest); break;
  case 'doctor': cmdDoctor(rest); break;
  case '--selftest': selftest(); break;
  case 'help': case undefined: console.log(HELP); break;
  default: die(`Неизвестная команда «${cmd}». См. agent-skills help`, 2);
}
