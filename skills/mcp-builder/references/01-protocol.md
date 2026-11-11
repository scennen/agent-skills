# Модуль 01: Протокол MCP (JSON-RPC 2.0)

## Кадрирование

- **stdio:** одно JSON-RPC сообщение на строку (newline-delimited). Сервер читает stdin, пишет stdout; логи — только stderr (иначе сломается парсер).
- **streamable-HTTP:** HTTP POST на единый эндпоинт; ответ — JSON или поток событий (SSE) для длительных операций.

## Рукопожатие

1. Клиент → `initialize { protocolVersion, capabilities, clientInfo }`.
2. Сервер → `result { protocolVersion, capabilities, serverInfo }`.
3. Клиент → `notifications/initialized` (далее работает tools/list и tools/call).

Версия протокола: согласуется в `initialize`; сервер отвечает своей, клиент решает совместимость. Не начинать работу до `initialized`.

## Вызовы

- `tools/list` → `{ tools: [ { name, description, inputSchema } ] }`
- `tools/call { name, arguments }` → `{ content: [ { type: 'text', text } ], isError? }`
- `resources/list` / `resources/read { uri }`
- `prompts/list` / `prompts/get { name, arguments }`

## Capabilities

Объявляйте только реализованное: `capabilities: { tools: {}, resources: { subscribe?: boolean }, prompts: {} }`. Лишние обещания — нарушение контракта.

## Ошибки JSON-RPC

`-32700` parse error · `-32601` method not found · `-32602` invalid params · `-32603` internal. Доменные ошибки возвращайте как `isError: true` c `{code, message, hint}` в content, а не как JSON-RPC error — модели проще понять.

## Проверка

Ответы на порядок байт/строк чувствительны: каждое сообщение заканчивается `\n`; никакого pretty-print; UTF-8.
