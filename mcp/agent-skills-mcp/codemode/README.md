# Cloudflare Code Mode для agent-skills-mcp

Как давать модели **всю коллекцию** (28 скиллов + гейты) в одном инструменте вместо 168 КБ определений. Сервер `agent-skills-mcp` остаётся обычным MCP; меняется способ дотянуться до него.

## Вариант A — client-side обёртка (`@cloudflare/codemode`)

```ts
// agent.ts — пример для Cloudflare Agents SDK (НЕ исполняется без @cloudflare/codemode и workerd)
import { codemode } from "@cloudflare/codemode/ai";
import { experimentalCreateMCPClient } from "@ai-sdk/mcp"; // ваш способ поднять MCP-клиент к stdio/HTTP

const mcp = await experimentalCreateMCPClient({ transport: { type: "stdio", command: "node", args: ["/path/to/mcp/agent-skills-mcp/src/server.mjs"] } });
const { system, tools } = codemode({ system: "You are a helpful coding agent.", tools: mcp.tools() });
// модель видит один инструмент `execute` + TypeScript-типы, сгенерированные из inputSchema ваших гейтов
```

Поток модели: `execute` → `search("plan-watch")` → найти гейт → `execute` с вызовом `run_gate` — в одном проходе, без раунд-трипов через JSON-вызовы.

## Вариант B — server-side «два инструмента» (большой каталог)

Если коллекция разрастётся до сотен скиллов/гейтов, выгоднее сервер, экспонирующий **только** `search()` и `execute()` против машиночитаемого описания каталога (аналог MCP-сервера Cloudflare API, февраль 2026):

```
search("landing hero copy")  → находит persuade-landing + модули
execute(`loadSkill('persuade-landing', { include_references: true })`)
```

Оценка ~единицы тысяч токенов за каталог вместо сотен килобайт определений.

## Деплой на Workers

1. `wrangler deploy` не требуется для stdio-режима локально; для изолятов нужен **Worker Loader API** (на дату написания — production beta, включать по подписке) либо `@cloudflare/codemode` поверх вашего Agent.
2. Bindings вместо ключей: MCP-клиент и любые секреты — переменные окружения Worker'а; код модели их не видит.
3. Лимиты изолята задайте явно (CPU-ms, память); результат кода — через `console.log`.
4. Каталог скиллов пакуйте в Worker как assets/модули (или смонтируйте контейнерный FS) — `AGENT_SKILLS_DIR` указывает серверу, где `skills/`.

## Честные ограничения

- Code Mode ≠ замена MCP; сервер не меняется.
- Для маленьких поверхностей выигрыша может не быть (определения code-инструмента сопоставимы с родными).
- Вне Cloudflare тот же скелет реализуется «code execution with MCP» (Anthropic) — та же логика: типы из схемы → единственный code-инструмент → песочница.
- Публикация `@scennen/agent-skills-mcp` на npm не выполнена; запускайте из репозитория.
