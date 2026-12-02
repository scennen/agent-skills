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
| `architect/diagrams` | Подразделение | `skills/architect/diagrams/PROMPT.md` | есть | 4 | `diagram-skeleton.mjs` | `diagram-questions.md` | — | 1 |
| `business-analyst` | Профессия | `skills/business-analyst/SKILL.md` | есть | — | — | — | — | — |
| `business-analyst/requirements` | Подразделение | `skills/business-analyst/requirements/PROMPT.md` | есть | 4 | — | `requirements-register.md`, `roadmap.md`, `tz-spec.md` | — | 1 |
| `database` | Профессия | `skills/database/SKILL.md` | есть | 2 | `db-audit.sql`, `search.mjs` | — | 1 | — |
| `designer` | Профессия | `skills/designer/SKILL.md` | есть | — | — | — | — | — |
| `designer/assets` | Подразделение | `skills/designer/assets/PROMPT.md` | есть | 1 | `assets.mjs` | — | — | — |
| `designer/communication` | Подразделение | `skills/designer/communication/PROMPT.md` | есть | 1 | `search.mjs` | — | 2 | — |
| `designer/motion` | Подразделение | `skills/designer/motion/PROMPT.md` | есть | 2 | `search.mjs` | `motion-tokens.css` | 1 | — |
| `designer/research` | Подразделение | `skills/designer/research/PROMPT.md` | есть | 1 | — | — | — | — |
| `designer/ui` | Подразделение | `skills/designer/ui/PROMPT.md` | есть | 4 | `contrast.mjs`, `search.mjs` | `design-tokens.css` | 5 | — |
| `designer/ux` | Подразделение | `skills/designer/ux/PROMPT.md` | есть | 2 | `search.mjs` | — | 2 | — |
| `designer/ux-writing` | Подразделение | `skills/designer/ux-writing/PROMPT.md` | есть | 1 | — | — | — | — |
| `devops` | Профессия | `skills/devops/SKILL.md` | есть | — | — | — | — | — |
| `devops/dependencies` | Подразделение | `skills/devops/dependencies/PROMPT.md` | есть | 2 | `dep-audit.mjs` | — | — | — |
| `devops/git` | Подразделение | `skills/devops/git/PROMPT.md` | есть | 4 | `pr-size.mjs` | `commit-msg.txt`, `pull-request.md` | — | 1 |
| `devops/release` | Подразделение | `skills/devops/release/PROMPT.md` | есть | 3 | `release-check.mjs` | `release-notes.md` | — | — |
| `devops/sre` | Подразделение | `skills/devops/sre/PROMPT.md` | есть | 3 | — | `postmortem.md`, `runbook.md`, `slo.md` | — | — |
| `engineer` | Профессия | `skills/engineer/SKILL.md` | есть | — | — | — | — | — |
| `engineer/backend` | Подразделение | `skills/engineer/backend/PROMPT.md` | есть | 9 | `backend-check.mjs`, `search.mjs` | `order-payment-flow.ts`, `presigned-file-upload.ts`, `price-tampering.test.ts`, `transactional-outbox.ts` | 2 | — |
| `engineer/cleanup` | Подразделение | `skills/engineer/cleanup/PROMPT.md` | есть | 5 | `dead-scan.mjs` | `cleanup-report.md`, `yagni-check.md` | — | — |
| `engineer/frontend` | Подразделение | `skills/engineer/frontend/PROMPT.md` | есть | 5 | `search.mjs` | — | 4 | — |
| `engineer/mcp` | Подразделение | `skills/engineer/mcp/PROMPT.md` | есть | 5 | — | `tool.json` | — | 1 |
| `engineer/review` | Подразделение | `skills/engineer/review/PROMPT.md` | есть | 4 | `diff-risk-scan.mjs` | `review-comment.md`, `review-report.md` | — | 1 |
| `engineer/security` | Подразделение | `skills/engineer/security/PROMPT.md` | есть | 2 | `check.mjs` | — | 1 | — |
| `pipeline` | Профессия | `skills/pipeline/SKILL.md` | есть | — | — | — | — | — |
| `pipeline/builder` | Подразделение | `skills/pipeline/builder/PROMPT.md` | есть | 19 | `budget-check.mjs`, `search.mjs`, `test-skill.mjs` | `design-tokens.css` | 13 | 5 |
| `pipeline/context` | Подразделение | `skills/pipeline/context/PROMPT.md` | есть | 4 | `budget-check.mjs` | `context-budget.md` | — | 1 |
| `pipeline/forge` | Подразделение | `skills/pipeline/forge/PROMPT.md` | есть | — | `eval-skill.mjs`, `live-dom-audit.mjs`, `new-skill.mjs`, `prose-check.mjs`, `sync-data.mjs`, `validate.mjs`, `verify.mjs` | — | — | — |
| `pipeline/intake` | Подразделение | `skills/pipeline/intake/PROMPT.md` | есть | 1 | `context-map.mjs`, `scan.mjs` | — | — | — |
| `pipeline/intent` | Подразделение | `skills/pipeline/intent/PROMPT.md` | есть | 7 | `gate.mjs`, `passport.mjs`, `state-check.mjs`, `state-drift.mjs` | `DECISIONS.md`, `HANDOFF.md`, `KNOWN-ISSUES.md`, `PROJECT-STATE.md` | — | — |
| `pipeline/interview` | Подразделение | `skills/pipeline/interview/PROMPT.md` | есть | — | — | — | — | — |
| `pipeline/prompt` | Подразделение | `skills/pipeline/prompt/PROMPT.md` | есть | 3 | `lint-prompt.mjs` | `compiled-prompt.md` | — | 1 |
| `product-manager` | Профессия | `skills/product-manager/SKILL.md` | есть | — | — | — | — | — |
| `product-manager/discovery` | Подразделение | `skills/product-manager/discovery/PROMPT.md` | есть | 2 | — | `discovery.md` | — | — |
| `product-manager/hypothesis` | Подразделение | `skills/product-manager/hypothesis/PROMPT.md` | есть | 4 | — | `hypothesis.md`, `mvp-experiment.md` | — | 1 |
| `project-manager` | Профессия | `skills/project-manager/SKILL.md` | есть | — | — | — | — | — |
| `qa-engineer` | Профессия | `skills/qa-engineer/SKILL.md` | есть | — | — | — | — | — |
| `qa-engineer/testing` | Подразделение | `skills/qa-engineer/testing/PROMPT.md` | есть | 9 | `load-check.mjs`, `plan-watch.mjs`, `test-scan.mjs` | `bug-report.md`, `constraints.md`, `tdd-task.md`, `test-plan.md`, `test-report.md` | — | 1 |
| `system-analyst` | Профессия | `skills/system-analyst/SKILL.md` | есть | — | — | — | — | — |
| `tech-writer` | Профессия | `skills/tech-writer/SKILL.md` | есть | — | — | — | — | — |
| `tech-writer/doc-sync` | Подразделение | `skills/tech-writer/doc-sync/PROMPT.md` | есть | 2 | `doc-drift.mjs` | `drift-report.md` | — | — |
| `tech-writer/documents` | Подразделение | `skills/tech-writer/documents/PROMPT.md` | есть | 4 | `build-docx.mjs`, `build-pdf.mjs`, `build-pptx.mjs`, `build-xlsx.mjs` | `report-structure.md` | — | 1 |

## 🤖 Subagents (EGM)

| Key | EGM Role | Mode | Workspace | Skills | File |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `cleanup-scout` | `goldfish` | `read-only` | `inherit` | `engineer/cleanup` | `agents/cleanup-scout.md` |
| `code-reviewer` | `goldfish` | `read-only` | `inherit` | `engineer/review` | `agents/code-reviewer.md` |
| `doubt-critic` | `goldfish` | `read-only` | `inherit` | `pipeline/intent` | `agents/doubt-critic.md` |
| `intake-scout` | `goldfish` | `read-only` | `inherit` | `pipeline/intake`, `pipeline/intent` | `agents/intake-scout.md` |
| `qa-verifier` | `goldfish` | `read-only` | `inherit` | `qa-engineer`, `qa-engineer/testing` | `agents/qa-verifier.md` |
| `security-auditor` | `goldfish` | `read-only` | `inherit` | `engineer/security` | `agents/security-auditor.md` |
| `slice-worker` | `worker` | `write-isolated` | `share` | `pipeline/builder`, `engineer/frontend`, `engineer/backend`, `database` | `agents/slice-worker.md` |

## 🚪 Точки входа

| Задача | Файл |
| :--- | :--- |
| Правила агента | `AGENTS.md` |
| Состояние проекта | `PROJECT-STATE.md` |
| Передача сессии | `HANDOFF.md` |
| Устойчивые решения | `docs/DECISIONS.md` |
| Известные сбои | `docs/KNOWN-ISSUES.md` |
| Карта контекста | `docs/CONTEXT-MAP.md` |
| Subagents & EGM | `agents/README.md` |
| EGM Protocol | `skills/pipeline/intent/references/06-egm-and-subagents.md` |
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
