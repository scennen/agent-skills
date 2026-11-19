# Agent Skills MCP — скиллы коллекции как MCP-сервер

> Zero-dep stdio MCP-сервер поверх локального клона `agent-skills`. Даёт агенту: каталог скиллов, загрузку `SKILL.md` (профессия) или `PROMPT.md` (подразделение) и references (как промпт-контекст) и запуск гейтов коллекции из строгого allowlist — без shell и без сети.

## Инструменты

| Инструмент | Пример аргументов | Что возвращает |
| :--- | :--- | :--- |
| `list_skills` | `{}` | JSON-массив `{name, version, description}` всех 43 юнитов |
| `load_skill` | `{"name":"qa-engineer/testing","include_references":true}` | `SKILL.md` или `PROMPT.md` (+ все `references/*.md` inline) |
| `run_gate` | `{"gate":"plan-watch","root":"/abs/path","args":["--staged"]}` | `{gate, root, exit, output}` |

**Allowlist гейтов** (только они исполняются, аргументы валидируются, без shell): `plan-watch` (`qa-engineer/testing`), `test-scan` (`qa-engineer/testing`), `diff-risk-scan` (`engineer/review`), `budget-check` (`pipeline/context`), `dep-audit` (`devops/dependencies`). `root` — абсолютный путь проекта.

## Ресурсы

`skill://<unit>/SKILL.md` · `skill://<unit>/PROMPT.md` · `skill://<unit>/README.md` · `skill://<unit>/references/<file>.md` — нативный MCP-доступ к текстам скиллов.

## Подключение

Сервер запускается из клонированного репозитория (навыки берутся из `../../../skills`; переопределение — env `AGENT_SKILLS_DIR`):

```json
{
  "mcpServers": {
    "agent-skills": {
      "command": "node",
      "args": ["<путь к репо>/mcp/agent-skills-mcp/src/server.mjs"]
    }
  }
}
```

Проверка: `node mcp/agent-skills-mcp/src/server.mjs --selftest`.

## Ограничения (честно)

- Скилл — это поведение, не код: MCP-режим даёт **знания** (SKILL.md/references) и **ноль-зависимостные гейты**, а не «выполни скилл за меня».
- Публикация в npm не выполнена: пакет `private: true`. Запуск — из репозитория или своего форка.
- Только stdio; streamable-HTTP и Cloudflare Code Mode — см. `codemode/`.
