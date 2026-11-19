# Карта контекста

> Файл создан командой `npm run context:write`. Не редактируйте его вручную. Проверка: `npm run context:check`. Карта показывает, какие файлы открывает агент для каждой роли. Она не заменяет `PROJECT-STATE.md`.

## 🧭 Как пользоваться картой

1. Найдите роль в таблице ниже.
2. Откройте промпт роли.
3. Проверьте справочники, скрипты, шаблоны и данные.
4. Передайте работу соседней роли по правилам профессии.

## 🗂️ Профессии и подразделения

| Ключ | Тип | Промпт | README | Справочники | Скрипты | Шаблоны | Данные | Примеры |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| `architect` | Профессия | `skills/architect/SKILL.md` | есть | — | — | — | — | — |
| `business-analyst` | Профессия | `skills/business-analyst/SKILL.md` | есть | — | — | — | — | — |
| `database` | Профессия | `skills/database/SKILL.md` | есть | 2 | `db-audit.sql`, `search.mjs` | — | 1 | — |
| `designer` | Профессия | `skills/designer/SKILL.md` | есть | — | — | — | — | — |
| `designer/assets` | Подразделение | `skills/designer/assets/PROMPT.md` | есть | 1 | `assets.mjs` | — | — | — |
| `designer/communication` | Подразделение | `skills/designer/communication/PROMPT.md` | есть | — | `search.mjs` | — | 2 | — |
| `designer/motion` | Подразделение | `skills/designer/motion/PROMPT.md` | есть | 2 | `search.mjs` | `motion-tokens.css` | 1 | — |
| `designer/research` | Подразделение | `skills/designer/research/PROMPT.md` | есть | 1 | — | — | — | — |
| `designer/ui` | Подразделение | `skills/designer/ui/PROMPT.md` | есть | 4 | `contrast.mjs`, `search.mjs` | `design-tokens.css` | 5 | — |
| `designer/ux` | Подразделение | `skills/designer/ux/PROMPT.md` | есть | 2 | `search.mjs` | — | 2 | — |
| `designer/ux-writing` | Подразделение | `skills/designer/ux-writing/PROMPT.md` | есть | 1 | — | — | — | — |
| `devops` | Профессия | `skills/devops/SKILL.md` | есть | — | — | — | — | — |
| `devops/sre` | Подразделение | `skills/devops/sre/PROMPT.md` | есть | 1 | — | — | — | — |
| `engineer` | Профессия | `skills/engineer/SKILL.md` | есть | — | — | — | — | — |
| `engineer/backend` | Подразделение | `skills/engineer/backend/PROMPT.md` | есть | 9 | `backend-check.mjs`, `search.mjs` | `order-payment-flow.ts`, `presigned-file-upload.ts`, `price-tampering.test.ts`, `transactional-outbox.ts` | 2 | — |
| `engineer/frontend` | Подразделение | `skills/engineer/frontend/PROMPT.md` | есть | 5 | `search.mjs` | — | 4 | — |
| `engineer/security` | Подразделение | `skills/engineer/security/PROMPT.md` | есть | 2 | `check.mjs` | — | 1 | — |
| `pipeline` | Профессия | `skills/pipeline/SKILL.md` | есть | — | — | — | — | — |
| `pipeline/builder` | Подразделение | `skills/pipeline/builder/PROMPT.md` | есть | 19 | `budget-check.mjs`, `search.mjs`, `test-skill.mjs` | `design-tokens.css` | 13 | 5 |
| `pipeline/forge` | Подразделение | `skills/pipeline/forge/PROMPT.md` | есть | — | `eval-skill.mjs`, `live-dom-audit.mjs`, `new-skill.mjs`, `prose-check.mjs`, `sync-data.mjs`, `validate.mjs`, `verify.mjs` | — | — | — |
| `pipeline/intake` | Подразделение | `skills/pipeline/intake/PROMPT.md` | есть | 1 | `context-map.mjs`, `scan.mjs` | — | — | — |
| `pipeline/intent` | Подразделение | `skills/pipeline/intent/PROMPT.md` | есть | 1 | `gate.mjs`, `state-check.mjs`, `state-drift.mjs` | `DECISIONS.md`, `HANDOFF.md`, `KNOWN-ISSUES.md`, `PROJECT-STATE.md` | — | — |
| `pipeline/interview` | Подразделение | `skills/pipeline/interview/PROMPT.md` | есть | — | — | — | — | — |
| `product-manager` | Профессия | `skills/product-manager/SKILL.md` | есть | — | — | — | — | — |
| `project-manager` | Профессия | `skills/project-manager/SKILL.md` | есть | — | — | — | — | — |
| `qa-engineer` | Профессия | `skills/qa-engineer/SKILL.md` | есть | — | — | — | — | — |
| `system-analyst` | Профессия | `skills/system-analyst/SKILL.md` | есть | — | — | — | — | — |
| `tech-writer` | Профессия | `skills/tech-writer/SKILL.md` | есть | — | — | — | — | — |

## 🚪 Точки входа

| Задача | Файл |
| :--- | :--- |
| Правила агента | `AGENTS.md` |
| Состояние проекта | `PROJECT-STATE.md` |
| Передача сессии | `HANDOFF.md` |
| Устойчивые решения | `docs/DECISIONS.md` |
| Известные сбои | `docs/KNOWN-ISSUES.md` |
| Карта контекста | `docs/CONTEXT-MAP.md` |
| Триггеры скиллов | `evals/triggers.json` |
| Валидатор коллекции | `skills/pipeline/forge/scripts/validate.mjs` |
| Проверка состояния | `skills/pipeline/intent/scripts/state-check.mjs` |
| Проверка дрейфа | `skills/pipeline/intent/scripts/state-drift.mjs` |
| Сканер проекта | `skills/pipeline/intake/scripts/scan.mjs` |

## 🧪 Проверки

| Проверка | Команда |
| :--- | :--- |
| Карта актуальна | `npm run context:check` |
| Коллекция целостна | `npm run validate` |
| Состояние заполнено | `npm run state` |
| Код не обогнал состояние | `npm run state:drift` |
| Триггеры точны | `npm run eval -- --all` |
