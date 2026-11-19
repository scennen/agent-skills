# Git Craft: история как артефакт

> Скилл ведёт git-дисциплину команды: conventional commits с типами и breaking-семантикой, короткоживущие ветки, PR-гигиена с измеримым размером, безопасный revert и восстановление через reflog, хуки как быстрые ворота качества.

## Фокус скилла

Типовая авария: история из «wip» и «fix» не объясняет, зачем изменения появились, и не даёт надёжного отката. Скилл делает историю читаемой, bisect-able и пригодной для CHANGELOG.

## Когда активировать

1. Оформление коммита и сообщения (conventional commits).
2. Подготовка PR: размер, описание, разбивка по срезам.
3. Откат/восстановление: revert, reflog, bisect.
4. Внедрение хуков и commit-msg проверки в репозиторий.

## Что внутри

* `scripts/pr-size.mjs` — zero-dep замер размера PR (`git numstat` против базы; `--max`, `--strict`, `--selftest`).
* `references/01-commits.md` — conventional commits: типы, scope, `!`, футеры, хорошо/плохо.
* `references/02-branches-and-pr.md` — trunk-based, нейминг веток, required checks, merge-политика.
* `references/03-revert-and-recovery.md` — revert vs reset, reflog, bisect, force-push discipline.
* `references/04-hooks.md` — pre-commit / commit-msg / pre-push.
* `templates/commit-msg.txt`, `templates/pull-request.md` — формы.
* `examples/release-branch-hygiene.md` — вымышленная чистка истории перед релизом.

## Роль в цикле разработки

Основание для `release-conductor` (релиз и откат) и `code-review-craft` (что смотреть в PR); питание CHANGELOG через `doc-sync`.

## Границы

Не заменяет code review, не настраивает CI-матрицы (см. `release-conductor`), не спорит с политикой merge в вашем хостинге — он задаёт дисциплину поверх неё.
