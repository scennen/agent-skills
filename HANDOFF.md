# Передача сессии: agent-skills

> Файл хранит состояние передачи между сессиями. Агент читает его после `PROJECT-STATE.md`. Агент обновляет его в конце сессии. Секреты и персональные данные не пишите.

## 📋 Метаданные

| Поле | Значение |
| :--- | :--- |
| Дата | 2026-12-02 |
| Ветка | `release/2.4.0` |
| Последний коммит | смотрите `git log -1` |
| База | remote `v1.22.0` (`114f75e`) слит в ветку |
| Стадия | `maintenance` |
| Владелец | Arseniy Obukhov |
| Активный план | `none` |

## ✅ Что сделано

1. Локальный `main` приведен к `origin/main` (`114f75e`).
2. Remote слит в `release/2.4.0` стратегией `ours` (коммит `780a317`).
3. Пятнадцать скиллов remote перенесены в существующие профессии.
4. `observe-ops` заменил `devops/sre`. Подразделение `sre` сохранено.
5. Перенесены MCP-сервер, CLI, golden-тесты и release workflow.
6. `doc-drift.mjs`, `skills-cli.mjs` и MCP-сервер адаптированы к модели юнитов.
7. `evals/golden/cases.mjs` и `copy-out.mjs` переведены на новые пути.
8. Bumped collection version to `2.5.0`. Catalog covers 12 professions, 31 units, and 7 EGM subagents.
9. Created the root `agents/` directory (`intake-scout`, `doubt-critic`, `code-reviewer`, `security-auditor`, `qa-verifier`, `cleanup-scout`, `slice-worker`) using the Elephant–Goldfish Model (EGM).
10. Added the EGM protocol `skills/pipeline/intent/references/06-egm-and-subagents.md`; updated `04-doubt-gate.md`, `02-stages-detail.md`, `AGENTS.md`, orchestrators, and role skills.
11. Updated `validate.mjs`, `context-map.mjs`, `state-drift.mjs`, `skills-cli.mjs`, and `agent-skills-mcp` for subagent validation, context mapping, installation, and plugin export.
12. Added `THIRD-PARTY-NOTICES.md` for third-party MIT notices and updated plugin and npm packaging.

## 🔄 Что в работе

1. Pull request из `release/2.4.0` в `main`.
2. Ревью переноса remote `v1.22.0`.

## 🚫 Что заблокировано

1. `gh` CLI не установлен. Pull request создается вручную по ссылке compare.
2. Локальный Node.js `v14.21.3` не запускает `fs.cpSync`. Для CLI и MCP используйте Node.js 26.

## ▶️ Следующий шаг

1. Открыть pull request по ссылке `https://github.com/scennen/agent-skills/compare/main...release/2.4.0?expand=1`.
2. Провести ревью и слить ветку в `main`.
3. После слияния обновить `PROJECT-STATE.md` и удалить ветку.

## 🗂️ Файлы в работе

| Путь | Роль | Состояние |
| :--- | :--- | :--- |
| `skills/engineer/SKILL.md` | Профессия инженера, 6 подразделений. | готово |
| `skills/devops/SKILL.md` | Профессия DevOps, 4 подразделения. | готово |
| `skills/pipeline/SKILL.md` | Процессная профессия, 7 подразделений. | готово |
| `skills/tech-writer/doc-sync/scripts/doc-drift.mjs` | Дрейф документации по модели юнитов. | готово |
| `evals/golden/` | Golden-тесты на новых путях. | готово |
| `mcp/agent-skills-mcp/` | MCP-сервер коллекции. | готово |
| `scripts/skills-cli.mjs` | Installer CLI, subagents, and Antigravity plugin export. | ready |
| `agents/` | 7 subagent profiles using the Elephant–Goldfish Model (EGM). | ready |
| `skills/pipeline/intent/references/06-egm-and-subagents.md` | Complete EGM (Elephant–Goldfish) and subagent delegation protocol. | ready |
| `THIRD-PARTY-NOTICES.md` | Third-party MIT notices and methodology attributions. | ready |
| `CHANGELOG.md` | Section `2.5.0`. | ready |

## 🧪 Проверки

| Проверка | Команда | Статус |
| :--- | :--- | :--- |
| Валидация коллекции | `npm run validate` | passed: 12 professions, 31 units, 7 subagents |
| Дрейф документации | `npm run drift` | пройдено |
| Golden-тесты | `npm run test:golden` | passed: 19 of 19 |
| Оценка триггеров | `npm run evals` | passed: 98% (382/390) |
| MCP-сервер | `npm run mcp -- --selftest` | passed: 10 of 10 |
| CLI | `node scripts/skills-cli.mjs --selftest` | passed: 43 skills, 7 subagents, plugin |
| Full verification | `npm run verify` | passed: 11 of 11 |

## 📝 Правила передачи

1. Обновите этот файл перед завершением сессии.
2. Запишите факты, а не намерения.
3. Назовите один следующий шаг.
4. Удалите устаревшие строки.
5. Не копируйте сюда журнал решений и известные сбои.
