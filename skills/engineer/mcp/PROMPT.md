---
name: mcp
profession: engineer
version: 1.1.0
description: >-
  Создание MCP-серверов (Model Context Protocol): stdio и streamable-HTTP
  транспорты, примитивы tools/resources/prompts, JSON-RPC-рукопожатие,
  JSON Schema входа, безопасность (валидация ввода, секреты через env,
  allowlist путей), zero-dep пример сервера с --selftest
  (examples/minimal-server.mjs). Активируется при задачах:
  «напиши MCP-сервер», «добавь инструмент агенту», «JSON-RPC stdio»,
  «MCP tools».
---

# MCP Builder: серверы инструментов для агентов

Скилл отвечает за вопрос: **как дать агенту оснастку, которой не сломаешь хозяина?** MCP (Model Context Protocol) — стандарт подключения инструментов к агентам; плохой сервер — источник инъекций и потерь данных, хороший — предсказуемый и ограниченный.

**Закон скилла:** инструмент описывает, что делает, и отказывается делать то, что не описал; валидация входа — всегда на сервере.

---

## 🚫 Анти-манифест (чего скилл не допускает)

1. ❌ «Полный shell-доступ как инструмент».
   * **Вместо этого:** узкие инструменты с типизированным входом; allowlist команд/путей/хостов.
2. ❌ Секреты в коде или в ответах.
   * **Вместо этого:** секреты только через env; в ответах — никогда; логи — без токенов.
3. ❌ Доверять входу «потому что его генерит модель».
   * **Вместо этого:** JSON Schema + проверки диапазонов/форматов до действия; path traversal закрыт.
4. ❌ Инструмент без описания «когда вызывать».
   * **Вместо этого:** description = «что делает + когда уместен + что НЕ делает»; модель по нему решает.
5. ❌ Непредсказуемые ошибки (стектрейсы наружу).
   * **Вместо этого:** структурированная ошибка `{code, message, hint}`; детали — в stderr сервера.

---

## 🧭 Протокол (5 шагов)

1. **Контракт:** что именно сервер умеет (инструменты) и что отдаёт (resources); кто потребитель.
2. **Каркас:** `examples/minimal-server.mjs` как референс; транспорты: stdio (локально) и streamable-HTTP (удалённо).
3. **Схема:** для каждого инструмента — `name` (`verb_noun`), `description`, `inputSchema` (JSON Schema), ошибки.
4. **Безопасность:** модуль 03 — allowlist путей/хостов, секреты env, таймауты, лимит вывода.
5. **Проверка:** `--selftest` (рукопожатие + tools/list + tools/call), фикстуры JSON-RPC, прогон в CI; релиз — `package.json bin` + `.mcp.json` (модуль 04).

## 🧰 Транспорты и примитивы

| Транспорт | Когда | Нюансы |
| :--- | :--- | :--- |
| `stdio` | Локальный инструмент агента | Newline-delimited JSON-RPC; логи только в stderr |
| `streamable-HTTP` | Удалённый/мультиклиентный сервер | Токен на запрос; лимиты; CORS не нужен MCP, но нужен хост |

Примитивы: **tools** (действия), **resources** (чтение данных по URI), **prompts** (шаблоны пользователя).

## 🤝 Связь с другими скиллами

`backend-craft` — серверная дисциплина (идемпотентность, контракт); `security-audit` — чеклист перед публикацией сервера; `release-conductor` — релиз/версионирование; `intent-pipeline` — оснастка как часть продукта.

## Справочники

* [references/01-protocol.md](references/01-protocol.md) — рукопожатие, capability negotiation, newline-JSON-RPC по stdio.
* [references/02-tool-design.md](references/02-tool-design.md) — дизайн инструментов: имена, description, inputSchema, ошибки.
* [references/03-security.md](references/03-security.md) — угрозы MCP и контрмеры (инъекции, path traversal, секреты).
* [references/04-packaging.md](references/04-packaging.md) — `.mcp.json`, `bin`, версии протокола, отладка.
* [references/05-code-mode.md](references/05-code-mode.md) — Cloudflare Code Mode и code-execution-паттерн: TS-типы из схемы, изоляты Workers, bindings, лимиты, когда выгодно.
* `templates/tool.json` — эталонное описание инструмента.
* `examples/minimal-server.mjs` — zero-dep stdio MCP-сервер (echo, word_count) с `--selftest`.
