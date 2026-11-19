---
name: git
profession: devops
version: 1.0.0
description: >-
  Git-дисциплина команды: conventional commits (тип/scope/!/footer),
  короткоживущие ветки и merge discipline, PR-гигиена (атомарность, размер,
  мотивация в описании), безопасный revert и восстановление (revert vs reset,
  reflog), хуки как ворота качества, гигиена истории до релиза
  (scripts/pr-size.mjs). Активируется при задачах: «оформи коммит»,
  «настрой conventional commits», «почисти историю перед релизом»,
  «как откатить», «сделай PR-шаблон».
---

# Git Craft: история как артефакт инженерного решения

Скилл отвечает за вопрос: **что говорит история репозитория тем, кто придёт после нас?** История — не побочный продукт, а документ: она объясняет «зачем», позволяет надёжно откатиться и питает CHANGELOG и bisect.

**Закон скилла:** атомарный коммит = одно решение + причина; всё остальное — шум.

---

## 🚫 Анти-манифест (чего скилл не допускает)

1. ❌ Коммиты «wip», «fix», «ещё правки».
   * **Вместо этого:** `type(scope): что и зачем` (conventional commits, модуль 01).
2. ❌ Смешение нескольких решений в одном коммите.
   * **Вместо этого:** один коммит — одна причина; разносить через `git add -p`.
3. ❌ Force-push в общую ветку.
   * **Вместо этого:** force-with-lease только в свою ветку до мержа; общую чинить revert-ом.
4. ❌ Мерж с красным CI или без описания PR.
   * **Вместо этого:** маленькие PR (≤ ~400 добавленных строк), описание: что/почему/как проверить.
5. ❌ «Откатить можно потом» без плана.
   * **Вместо этого:** revert до релиза репетируется; reflog и revert — модуль 03.

---

## 🧭 Протокол (5 шагов)

1. **Перед коммитом:** `git status` + диф прочитан целиком; чужие файлы не трогаем.
2. **Коммит:** conventional commits; тело — «почему», а не «что» (диф виден).
3. **PR:** размер (`node skills/devops/git/scripts/pr-size.mjs . --base origin/main`), описание по `templates/pull-request.md`, связка с тикетом.
4. **Мерж:** по политике команды (merge commit / squash / rebase); main защищён required checks.
5. **При необходимости — откат:** `git revert <sha>`; конфликт → откат только проблемного коммита (не bisect вслепую).

## 📐 Размеры и метрики

| Метрика | Ориентир |
| :--- | :--- |
| Строки добавленные в PR | ≤ ~400 (дальше — просьба разбить) |
| Время жизни ветки | ≤ 2–3 дня (иначе ребейз/мерж main каждый день) |
| Коммиты в PR | 1 (squash) или серия осмысленных |
| Доля revert-коммитов | < 5% — выше = проблемы в процессе |

## 🤝 Связь с другими скиллами

`release-conductor` — ворота релиза и откат в проде; `code-review-craft` — что смотреть в PR; `doc-sync` — CHANGELOG из истории; `test-craft` — зелёный CI до мержа.

## Справочники

* [references/01-commits.md](references/01-commits.md) — conventional commits: типы, scope, breaking, футеры; примеры хорошо/плохо.
* [references/02-branches-and-pr.md](references/02-branches-and-pr.md) — trunk-based / GitHub Flow, PR-гигиена, required checks.
* [references/03-revert-and-recovery.md](references/03-revert-and-recovery.md) — revert vs reset, reflog, потерянные коммиты, bisect.
* [references/04-hooks.md](references/04-hooks.md) — pre-commit/commit-msg/pre-push хуки как ворота качества.
* [templates/commit-msg.txt](templates/commit-msg.txt) · [templates/pull-request.md](templates/pull-request.md) — формы.
* [examples/release-branch-hygiene.md](examples/release-branch-hygiene.md) — вымышленная подготовка ветки релиза.
* `scripts/pr-size.mjs` — размер PR по `git numstat`; `--base`, `--strict`, `--selftest`.
