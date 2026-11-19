# Модуль 04: Упаковка и релиз

## package.json (Node)

```json
{
  "name": "my-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "bin": { "my-mcp-server": "server.mjs" },
  "engines": { "node": ">=18" }
}
```

`npm publish` → `npx my-mcp-server`. Python: `pyproject.toml` + entry point + `uvx`.

## .mcp.json для клиента

```json
{
  "mcpServers": {
    "mine": {
      "command": "node",
      "args": ["/abs/path/server.mjs"],
      "env": { "API_KEY": "<берётся из env агента>" }
    }
  }
}
```

Не вкладывать токены в файл репозитория; документировать, какие env обязательны.

## Отладка

- Логи — только stderr (stdout зарезервирован под JSON-RPC).
- `MCP_DEBUG=1` → подробные логи (без секретов).
- Проверка руками: `node server.mjs --selftest`; интеграция: реальным клиентом (`claude mcp add …` / конфиг IDE).

## Версионирование

Семвер сервера независим от `protocolVersion`; при смене протокола — повышать major сервера и обновлять capabilities. CHANGELOG с секцией «инструменты добавлены/изменены/удалены» — для схемы это breaking.

## Тестирование в CI

`--selftest` (рукопожатие + list + call) как поведенческий тест; отдельно негативные фикстуры (невалидные аргументы → isError, не краш).
