# Модуль 01: Conventional Commits

Формат: `type(scope)!: краткое описание в настоящем времени`

## Типы

`feat` — новая возможность · `fix` — исправление бага · `docs` — только документация · `refactor` — без смены поведения · `perf` — производительность · `test` — тесты · `build`/`ci` — сборка и пайплайн · `chore` — прочее (зависимости, версии) · `revert` — откат.

`!` после типа/scope — breaking change (обязателен футер `BREAKING CHANGE: <что и как мигрировать>`). `scope` — модуль/домен: `feat(billing): …`.

## Хорошо vs плохо

| Плохо | Хорошо |
| :--- | :--- |
| `fix` | `fix(auth): не обновляй lastLogin при невалидном refresh-токене` |
| `wip wip` | — не коммитить вовсе; либо `git stash` |
| `update` | `build(deps): express 4.19 → 5.0 (esm-only, breaking)` |
| `Merge branch 'main' into main` | мержить с осмысленным сообщением или rebase |

## Тело коммита

Отвечает «почему», не «что»: контекст, альтернативы, ссылки на инцидент/тикет. Пустое тело допустимо только для `chore` и очевидных `docs`.

## Футеры

`Refs: BILL-88` · `Co-authored-by: …` · `BREAKING CHANGE: …` · `Closes #123`.

## Автоматизация

Ограничение типов и формата — в `commit-msg` хук (модуль 04) и CI-проверку PR; `git commit` шаблон в проекте (`git config commit.template`).
