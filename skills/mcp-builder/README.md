# MCP Builder: серверы инструментов для агентов

> Скилл ведёт создание MCP-серверов (Model Context Protocol): stdio/streamable-HTTP транспорты, примитивы tools/resources/prompts, JSON Schema-контракты, безопасность (валидация, allowlist путей/хостов, секреты только env), упаковка (`bin`, `.mcp.json`) и selftest.

## Фокус скилла

Типовая авария: «инструмент», который даёт модели полный shell или безудержную сеть, — дыра, которой иначе не существовало бы. Скилл учит строить узкие, проверяемые, ограниченные инструменты.

## Когда активировать

1. Нужен свой MCP-сервер: доступ к данным/API/инструментам репозитория для агента.
2. Есть идея «дать агенту инструмент X» — уточнить дизайн до кода.
3. Разбор чужого MCP-сервера: безопасность и контракты.
4. Упаковка и публикация готового сервера.

## Что внутри

* `examples/minimal-server.mjs` — рабочий zero-dep stdio MCP-сервер (echo, word_count) с `--selftest` (рукопожатие + list + call против живого дочернего процесса).
* `references/01-protocol.md` — JSON-RPC, newline-кадрирование, `initialize`, capabilities.
* `references/02-tool-design.md` — имена `verb_noun`, description «когда вызывать», inputSchema, структурированные ошибки.
* `references/03-security.md` — инъекции через контент, path traversal/SSRF, секреты env, лимиты вывода.
* `references/04-packaging.md` — package.json `bin`, `.mcp.json`, версионирование, CI-прогон.
* `references/05-code-mode.md` — Cloudflare Code Mode и code-execution-паттерн (типы из схемы, изоляты, bindings, лимиты, когда выгодно).
* `templates/tool.json` — эталонное описание инструмента.

## Роль в цикле разработки

Инструментальный слой между бэкендом (`backend-craft`) и агентом; публикация — `release-conductor`, предрелизный чеклист — `security-audit`.

## Границы

Не изобретает протокол (спецификация MCP снаружи), не публикует серверы в реестры за вас, не заменяет ревью безопасности на проде.
