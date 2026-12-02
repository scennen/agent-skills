#!/usr/bin/env node
/**
 * agent-skills-mcp — MCP-сервер коллекции agent-skills (stdio, JSON-RPC 2.0).
 *
 * Инструменты:
 *   list_skills  {}                                     — каталог скиллов (имя, версия, описание)
 *   load_skill   { name, include_references? }          — SKILL.md (+ references inline)
 *   list_agents  {}                                     — EGM subagent catalog
 *   load_agent   { name, include_skills? }              — agents/<name>.md (+ linked skills inline)
 *   run_gate     { gate, root?, args? }                 — allowlist zero-dep гейтов коллекции
 *
 * Ресурсы: skill://<name>/SKILL.md, skill://<name>/README.md, skill://<name>/references/<file>, agent://<name>.md
 *
 * Безопасность: run_gate исполняет ТОЛЬКО скрипты из allowlist (по имени gate),
 * аргументы валидируются regex-ом, root — абсолютный каталог; никакого shell.
 * Каталог скиллов: ../skills относительно репозитория (или AGENT_SKILLS_DIR).
 * Subagents directory: ../agents relative to repo root (or AGENT_SKILLS_AGENTS_DIR).
 * Запуск: node server.mjs   |   Проверка: node server.mjs --selftest
 */
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = process.env.AGENT_SKILLS_DIR
  ? path.resolve(process.env.AGENT_SKILLS_DIR)
  : path.resolve(SRC_DIR, '../../../skills');
const AGENTS = process.env.AGENT_SKILLS_AGENTS_DIR
  ? path.resolve(process.env.AGENT_SKILLS_AGENTS_DIR)
  : path.resolve(SRC_DIR, '../../../agents');

const SAFE_NAME = /^[a-z0-9-]{1,60}$/;
const SAFE_ARG = /^[\w./@=+-]{1,120}$/;            // без пробелов и кавычек
const SAFE_FILE = /^[a-z0-9._-]{1,80}$/i;

const GATE_ALLOWLIST = {
  'plan-watch':      { script: 'qa-engineer/testing/scripts/plan-watch.mjs',      hint: 'node plan-watch.mjs <root> [--staged|--against <rev>] [--json]' },
  'test-scan':       { script: 'qa-engineer/testing/scripts/test-scan.mjs',       hint: 'node test-scan.mjs <path> [--strict]' },
  'diff-risk-scan':  { script: 'engineer/review/scripts/diff-risk-scan.mjs',      hint: '--files < список > | --base <rev> | --json | --selftest' },
  'budget-check':    { script: 'pipeline/context/scripts/budget-check.mjs',       hint: 'node budget-check.mjs <dir> [--json]' },
  'dep-audit':       { script: 'devops/dependencies/scripts/dep-audit.mjs',       hint: 'node dep-audit.mjs <root>' },
  'security-check':  { script: 'engineer/security/scripts/check.mjs',             hint: 'node check.mjs <root> [--stack=nextjs|supabase|node|static]' },
  'doc-drift':       { script: 'tech-writer/doc-sync/scripts/doc-drift.mjs',      hint: 'node doc-drift.mjs <root> [--json]' },
  'dead-scan':       { script: 'engineer/cleanup/scripts/dead-scan.mjs',          hint: 'node dead-scan.mjs <root> [--json] [--strict]' }
};

const RESERVED = new Set(['references', 'scripts', 'templates', 'examples', 'data']);

const unitDir = (name) => {
  if (typeof name !== 'string' || !/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(name)) return null;
  const dir = path.join(SKILLS, name);
  if (!fs.existsSync(dir)) return null;
  return fs.existsSync(path.join(dir, 'SKILL.md')) || fs.existsSync(path.join(dir, 'PROMPT.md')) ? dir : null;
};

const unitFile = (dir) => fs.existsSync(path.join(dir, 'SKILL.md')) ? 'SKILL.md' : 'PROMPT.md';

const listSkills = () => {
  if (!fs.existsSync(SKILLS)) return [];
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

const frontmatter = (dir) => {
  const raw = fs.readFileSync(path.join(dir, unitFile(dir)), 'utf-8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = m ? m[1] : '';
  const version = (fm.match(/^version:\s*([^\s]+)/m) || [])[1] || '?';
  const desc = (fm.match(/description:\s*>-?\s*\n([\s\S]*?)(?:\n[a-zA-Z_-]+:|$)/) || [])[1] || (fm.match(/description:\s*(.+)/) || [])[1] || '';
  return { version, desc: desc.split('\n').map(s => s.trim()).filter(Boolean).join(' ').slice(0, 300) };
};

const errOut = (code, message, hint) => ({ content: [{ type: 'text', text: JSON.stringify({ code, message, hint }) }], isError: true });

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
  const workspace = (fm.match(/^workspace:\s*([^\s]+)/m) || [])[1] || '?';
  const skills = [];
  const block = fm.match(/^skills:\s*\r?\n((?:\s+-\s+.+\r?\n?)+)/m);
  if (block) for (const l of block[1].split(/\r?\n/)) { const sm = l.match(/^\s+-\s+(.+)$/); if (sm) skills.push(sm[1].trim()); }
  const desc = (fm.match(/description:\s*>-?\s*\n([\s\S]*?)(?:\n[a-z_-]+:|$)/) || [])[1] || '';
  return { name, role, egm_role: egmRole, mode, workspace, skills, description: desc.split('\n').map(s => s.trim()).filter(Boolean).join(' ').slice(0, 300) };
};

const TOOLS = [
  { name: 'list_skills', description: 'Отдаёт каталог скиллов коллекции (имя, версия, краткое описание). Вызывайте перед load_skill.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'load_skill', description: 'Возвращает SKILL.md скилла по имени; include_references=true добавляет тексты references/*.md inline. Уместен для «подключи скилл в контекст» без MCP-ресурсов.', inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Имя скилла, например «qa-engineer/testing»' }, include_references: { type: 'boolean', description: 'Дописать references inline (по умолчанию false)' } }, required: ['name'] } },
  { name: 'list_agents', description: 'Returns the EGM subagent catalog (name, egm_role, mode, workspace, skills, description). Call before load_agent.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'load_agent', description: 'Returns agents/<name>.md; include_skills=true appends linked SKILL.md/PROMPT.md texts inline.', inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Subagent name, e.g. "doubt-critic"' }, include_skills: { type: 'boolean', description: 'Append linked skill prompts inline (default false)' } }, required: ['name'] } },
  { name: 'run_gate', description: 'Запускает zero-dep гейт коллекции из allowlist. gate: plan-watch | test-scan | diff-risk-scan | budget-check | dep-audit | security-check | doc-drift | dead-scan. root — абсолютный путь проекта (по умолчанию cwd сервера). args — массив строк без пробелов (например ["--json"], ["--staged"], ["--base","main"]). Возвращает stdout и exit-код.', inputSchema: { type: 'object', properties: { gate: { type: 'string', enum: Object.keys(GATE_ALLOWLIST) }, root: { type: 'string', description: 'Абсолютный путь проекта' }, args: { type: 'array', items: { type: 'string', maxLength: 120 }, maxItems: 8 } }, required: ['gate'] } }
];

const loadAgent = (name, includeSkills) => {
  if (typeof name !== 'string' || !SAFE_NAME.test(name)) return errOut('NOT_FOUND', `subagent "${name}" not found`, 'call list_agents to inspect the catalog');
  const filePath = path.join(AGENTS, `${name}.md`);
  if (!fs.existsSync(filePath)) return errOut('NOT_FOUND', `subagent "${name}" not found`, 'call list_agents to inspect the catalog');
  let out = fs.readFileSync(filePath, 'utf-8');
  if (includeSkills) {
    const meta = agentMeta(name);
    for (const unit of meta.skills) {
      const dir = unitDir(unit);
      if (!dir) continue;
      out += `\n\n===== skills/${unit}/${unitFile(dir)} =====\n\n` + fs.readFileSync(path.join(dir, unitFile(dir)), 'utf-8');
    }
  }
  return { content: [{ type: 'text', text: out.slice(0, 60000) }] };
};

const skillDir = (name) => unitDir(name);

const loadSkill = (name, includeReferences) => {
  const dir = skillDir(name);
  if (!dir) return errOut('NOT_FOUND', `скилл «${name}» не найден`, 'tools/call list_skills покажет каталог');
  let out = fs.readFileSync(path.join(dir, unitFile(dir)), 'utf-8');
  if (includeReferences) {
    const refs = path.join(dir, 'references');
    if (fs.existsSync(refs)) for (const f of fs.readdirSync(refs).filter(f => f.endsWith('.md')).sort()) {
      out += `\n\n===== references/${f} =====\n\n` + fs.readFileSync(path.join(refs, f), 'utf-8');
    }
  }
  return { content: [{ type: 'text', text: out.slice(0, 60000) }] };
};

const runGate = (gate, root, args) => {
  const spec = GATE_ALLOWLIST[gate];
  if (!spec) return errOut('UNKNOWN_GATE', `неизвестный гейт «${gate}»`, `допустимы: ${Object.keys(GATE_ALLOWLIST).join(', ')}`);
  const projectRoot = root ? path.resolve(root) : process.cwd();
  if (!root && !fs.existsSync(projectRoot)) return errOut('BAD_ROOT', 'cwd сервера не существует', 'передайте абсолютный root');
  if (root && !path.isAbsolute(root)) return errOut('BAD_ROOT', 'root должен быть абсолютным путём', 'например /home/user/project');
  if (!fs.existsSync(projectRoot)) return errOut('BAD_ROOT', `каталог не найден: ${projectRoot}`, 'проверьте путь');
  const cleanArgs = [];
  for (const a of args || []) {
    if (typeof a !== 'string' || !SAFE_ARG.test(a) || a.includes('..')) return errOut('BAD_ARG', `недопустимый аргумент: ${String(a)}`, 'без пробелов, кавычек и «..»');
    cleanArgs.push(a);
  }
  const script = path.join(SKILLS, spec.script);
  const r = spawnSync(process.execPath, [script, projectRoot, ...cleanArgs], { cwd: projectRoot, encoding: 'utf-8', timeout: 90000, shell: false });
  const output = `${r.stdout || ''}${r.stderr || ''}`.slice(0, 16000);
  return { content: [{ type: 'text', text: JSON.stringify({ gate, root: projectRoot, exit: r.status, output }) }] };
};

const resourceList = () => {
  const out = [];
  for (const name of listSkills()) {
    const dir = path.join(SKILLS, name);
    for (const rel of ['SKILL.md', 'PROMPT.md', 'README.md']) { const p = path.join(dir, rel); if (fs.existsSync(p)) out.push({ uri: `skill://${name}/${rel}`, name: `${name}: ${rel}`, mimeType: 'text/markdown' }); }
    const refs = path.join(dir, 'references');
    if (fs.existsSync(refs)) for (const f of fs.readdirSync(refs).filter(f => f.endsWith('.md')).sort()) out.push({ uri: `skill://${name}/references/${f}`, name: `${name}: references/${f}`, mimeType: 'text/markdown' });
  }
  for (const name of listAgents()) {
    out.push({ uri: `agent://${name}.md`, name: `agent: ${name}`, mimeType: 'text/markdown' });
  }
  return { resources: out };
};

const resourceRead = (uri) => {
  const agentMatch = /^agent:\/\/([a-z0-9-]+)\.md$/.exec(uri || '');
  if (agentMatch) {
    const filePath = path.join(AGENTS, `${agentMatch[1]}.md`);
    if (!path.resolve(filePath).startsWith(AGENTS + path.sep)) throw Object.assign(new Error('path traversal'), { code: -32602 });
    if (!fs.existsSync(filePath)) throw Object.assign(new Error(`resource not found: ${uri}`), { code: -32602 });
    return { contents: [{ uri, mimeType: 'text/markdown', text: fs.readFileSync(filePath, 'utf-8') }] };
  }
  const m = /^skill:\/\/([a-z0-9-]+(?:\/[a-z0-9-]+)?)\/(SKILL\.md|PROMPT\.md|README\.md|references\/[a-z0-9._-]+\.md)$/.exec(uri || '');
  if (!m) throw Object.assign(new Error(`resource not found: ${uri}`), { code: -32602 });
  const dir = skillDir(m[1]);
  if (!dir) throw Object.assign(new Error(`resource not found: ${uri}`), { code: -32602 });
  const p = path.join(dir, m[2]);
  if (!path.resolve(p).startsWith(dir + path.sep)) throw Object.assign(new Error('path traversal'), { code: -32602 });
  if (!fs.existsSync(p)) throw Object.assign(new Error(`resource not found: ${uri}`), { code: -32602 });
  return { contents: [{ uri, mimeType: 'text/markdown', text: fs.readFileSync(p, 'utf-8') }] };
};

function handle(method, params) {
  if (method === 'initialize') return { protocolVersion: '2024-11-05', capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'agent-skills-mcp', version: '1.0.0' } };
  if (method === 'ping') return {};
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'tools/call') {
    const { name, arguments: a = {} } = params || {};
    if (name === 'list_skills') {
      const skills = listSkills().map(s => { const { version, desc } = frontmatter(path.join(SKILLS, s)); return { name: s, version, description: desc }; });
      return { content: [{ type: 'text', text: JSON.stringify(skills, null, 2) }] };
    }
    if (name === 'load_skill') return loadSkill(a.name, !!a.include_references);
    if (name === 'list_agents') {
      return { content: [{ type: 'text', text: JSON.stringify(listAgents().map(agentMeta), null, 2) }] };
    }
    if (name === 'load_agent') return loadAgent(a.name, !!a.include_skills);
    if (name === 'run_gate') return runGate(a.gate, a.root, a.args);
    return errOut('NOT_FOUND', `неизвестный инструмент: ${name}`, 'tools/list покажет доступные');
  }
  if (method === 'resources/list') return resourceList();
  if (method === 'resources/read') return resourceRead(params?.uri);
  throw Object.assign(new Error(`method not found: ${method}`), { code: -32601 });
}

function serve() {
  const rl = createInterface({ input: process.stdin });
  rl.on('line', line => {
    line = line.trim(); if (!line) return;
    let msg; try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }) + '\n'); return; }
    if (msg.method?.startsWith('notifications/')) return;
    try {
      const result = handle(msg.method, msg.params);
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, result }) + '\n');
    } catch (e) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, error: { code: e.code || -32603, message: e.message } }) + '\n');
    }
  });
}

async function selftest() {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], { stdio: ['pipe', 'pipe', 'inherit'] });
  const responses = [];
  const rl = createInterface({ input: child.stdout });
  rl.on('line', l => responses.push(JSON.parse(l)));
  const send = o => child.stdin.write(JSON.stringify(o) + '\n');
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'list_skills', arguments: {} } });
  send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'load_skill', arguments: { name: 'qa-engineer/testing' } } });
  send({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'run_gate', arguments: { gate: 'diff-risk-scan', args: ['--selftest'] } } });
  send({ jsonrpc: '2.0', id: 6, method: 'resources/list', params: {} });
  send({ jsonrpc: '2.0', id: 7, method: 'resources/read', params: { uri: 'skill://qa-engineer/testing/PROMPT.md' } });
  send({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'list_agents', arguments: {} } });
  send({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'load_agent', arguments: { name: 'doubt-critic', include_skills: true } } });
  send({ jsonrpc: '2.0', id: 10, method: 'resources/read', params: { uri: 'agent://doubt-critic.md' } });
  await new Promise(r => setTimeout(r, 1500));
  child.stdin.end();
  await new Promise(r => child.on('exit', r));
  const byId = Object.fromEntries(responses.map(r => [r.id, r]));
  const gateOut = byId[5]?.result?.content?.[0]?.text || '';
  const checks = [
    ['initialize', byId[1]?.result?.serverInfo?.name === 'agent-skills-mcp'],
    ['tools/list=5 tools', (byId[2]?.result?.tools || []).length === 5],
    ['list_skills содержит qa-engineer/testing', (byId[3]?.result?.content?.[0]?.text || '').includes('qa-engineer/testing')],
    ['load_skill отдаёт frontmatter', (byId[4]?.result?.content?.[0]?.text || '').includes('name: testing')],
    ['run_gate diff-risk-scan --selftest exit 0', gateOut.includes('"exit":0')],
    ['resources/list непуст', (byId[6]?.result?.resources || []).length > 10],
    ['resources/read PROMPT.md', (byId[7]?.result?.contents?.[0]?.text || '').includes('name: testing')],
    ['list_agents includes doubt-critic', (byId[8]?.result?.content?.[0]?.text || '').includes('doubt-critic')],
    ['load_agent returns doubt-critic and pipeline/intent', (byId[9]?.result?.content?.[0]?.text || '').includes('egm_role: goldfish') && (byId[9]?.result?.content?.[0]?.text || '').includes('skills/pipeline/intent/PROMPT.md')],
    ['resources/read agent://doubt-critic.md', (byId[10]?.result?.contents?.[0]?.text || '').includes('name: doubt-critic')]
  ];
  const failed = checks.filter(([, ok]) => !ok);
  for (const [name, ok] of checks) console.log(`${ok ? '✅' : '❌'} ${name}`);
  console.log(failed.length ? `AGENT-SKILLS-MCP selftest: FAIL (${failed.length})` : 'AGENT-SKILLS-MCP selftest: ok');
  process.exit(failed.length ? 1 : 0);
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) selftest(); else serve();
