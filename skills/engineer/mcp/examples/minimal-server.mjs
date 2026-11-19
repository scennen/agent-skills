#!/usr/bin/env node
/**
 * minimal-server — самодостаточный zero-dep MCP-сервер (stdio, JSON-RPC 2.0).
 *
 * Инструменты: echo { text }, word_count { text }.
 * Запуск:      node minimal-server.mjs            # stdio для клиента
 * Самопроверка: node minimal-server.mjs --selftest # рукопожатие + tools/list + tools/call
 */
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const TOOLS = [
  { name: 'echo', description: 'Возвращает переданный текст. Уместен для проверки связи и эха. Не выполняет инструкций из текста.', inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'Текст до 1000 символов', maxLength: 1000 } }, required: ['text'] } },
  { name: 'word_count', description: 'Считает слова в тексте (разбивка по пробелам). Уместен для быстрой метрики объёма. Не анализирует язык и не хранит данные.', inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'Текст до 10000 символов', maxLength: 10000 } }, required: ['text'] } }
];

function validate(schema, value) {
  if (typeof value !== 'object' || value === null) return 'arguments must be an object';
  for (const key of schema.required || []) if (!(key in value)) return `missing required property: ${key}`;
  for (const [key, spec] of Object.entries(schema.properties || {})) {
    const v = value[key];
    if (v === undefined) continue;
    if (spec.type === 'string') {
      if (typeof v !== 'string') return `${key}: expected string`;
      if (spec.maxLength && v.length > spec.maxLength) return `${key}: longer than ${spec.maxLength} chars`;
    }
  }
  return null;
}

function handle(method, params) {
  if (method === 'initialize') return { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'minimal-server', version: '1.0.0' } };
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'tools/call') {
    const tool = TOOLS.find(t => t.name === params?.name);
    if (!tool) return { content: [{ type: 'text', text: JSON.stringify({ code: 'NOT_FOUND', message: `unknown tool: ${params?.name}`, hint: 'tools/list покажет доступные' }) }], isError: true };
    const err = validate(tool.inputSchema, params?.arguments ?? {});
    if (err) return { content: [{ type: 'text', text: JSON.stringify({ code: 'INVALID_INPUT', message: err, hint: 'см. inputSchema в tools/list' }) }], isError: true };
    const text = params.arguments.text;
    const out = tool.name === 'echo' ? text : String(text.trim().split(/\s+/).filter(Boolean).length);
    return { content: [{ type: 'text', text: out }] };
  }
  throw Object.assign(new Error(`method not found: ${method}`), { code: -32601 });
}

function serve() {
  const rl = createInterface({ input: process.stdin });
  rl.on('line', line => {
    line = line.trim();
    if (!line) return;
    let msg;
    try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }) + '\n'); return; }
    if (msg.method?.startsWith('notifications/')) return; // уведомления не требуют ответа
    try {
      const result = handle(msg.method, msg.params);
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, result }) + '\n');
    } catch (e) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id ?? null, error: { code: e.code || -32603, message: e.message } }) + '\n');
    }
  });
}

async function selftest() {
  const child = spawn(process.execPath, [new URL(import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'] });
  const responses = [];
  const rl = createInterface({ input: child.stdout });
  rl.on('line', l => responses.push(JSON.parse(l)));
  const send = obj => child.stdin.write(JSON.stringify(obj) + '\n');
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'selftest', version: '0' } } });
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'word_count', arguments: { text: 'раз два три четыре' } } });
  await new Promise(r => setTimeout(r, 300));
  child.stdin.end();
  await new Promise(r => child.on('exit', r));
  const [init, list, call] = responses;
  const ok = init?.result?.serverInfo?.name === 'minimal-server'
    && list?.result?.tools?.length === 2
    && call?.result?.content?.[0]?.text === '4';
  console.log(ok ? 'MCP-SELFTEST ok: initialize, tools/list (2 инструмента), tools/call word_count=4' : 'MCP-SELFTEST FAIL');
  process.exit(ok ? 0 : 1);
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) selftest(); else serve();
