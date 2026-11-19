# Test Craft: тестирование сервисов, кода и дизайна

> Скилл отвечает на вопрос: на каком основании мы верим, что это работает? От инвентаря тестов до зелёного CI.

## Когда активировать

1. «Протестируй сервис/API», «покрой тестами», «напиши e2e на критические пути».
2. «Почему тесты не ловят баги?», «проверь качество тестов».
3. «Спланируй тесты перед релизом», «test strategy».
4. Перед мержем в `main`: CI и ворота качества тестов.

## Фокус

Типовая авария: код «зелёный», потому что тестов мало или они ничего не проверяют; проблема всплывает на деньгах, авторизации или данных. Скилл выстраивает пирамиду по типу продукта, бьёт по рискам первыми и не даёт мержить с красным или пустым CI.

## Что внутри

* `scripts/test-scan.mjs` — zero-dep скан качества тестов: ассерты, `.skip/.only`, sleep-ожидания, snapshot, пустые catch, общее изменяемое состояние. Флаги `--json` и `--strict`.
* `references/01-test-pyramids.md` — матрица пирамид по типу продукта (landing / web-app / backend-api / library).
* `references/02-test-quality.md` — антипаттерны тестов и что именно детектит сканер.
* `references/03-risk-matrix.md` — порядок: деньги → авторизация → данные; вероятность × ущерб.
* `references/04-gates-and-ci.md` — ворота перед мержем и CI-контур.
* `references/05-regression-testing.md` — регрессия: regression pack и ratchet покрытия.
* `references/06-load-and-performance.md` — нагрузка: профили load/stress/spike/soak, метрики, R2-безопасность прогона.
* `references/07-bug-fixing.md` — протокол баг-фикса: repro → fix → регрессионный тест → verify.
* `references/08-tdd-loop.md` — TDD-цикл red → green → refactor; characterization-тесты для легаси.
* `references/09-constraints-contract.md` — договор качества CONSTRAINTS.md и watcher ослабления планки (`scripts/plan-watch.mjs`).
* `templates/tdd-task.md` — чеклист итерации RED/GREEN/REFACTOR на одну задачу.
* `scripts/load-check.mjs` — zero-dep нагрузочный зонд (RPS, p50/p95/p99) с отказом на чужом проде без `--allow-prod`.
* `templates/test-plan.md`, `templates/test-report.md`, `templates/bug-report.md` — артефакты.
* `examples/billing-saas-plan.md` — вымышленный полный план для подписочного API.

## Роль в цикле разработки

Скилл стоит между сборкой (`web-ultimate-builder`, `frontend-craft`, `backend-craft`) и релизом: он проверяет результат и даёт ворота. Вход — `docs/plans/<slug>/PASSPORT.md` из `intent-pipeline` (R2-зоны — первые под тесты). Дальше по цепочке идут `security-audit` и, при релизе, `release-conductor`.

## Связь с коллекцией

| Сосед | Роль |
| :--- | :--- |
| `intent-pipeline` | Паспорт (охват, R2-зоны) и срезы стадии 5. |
| `web-ultimate-builder` | `verify-browser` — браузерные проверки и a11y для фронта. |
| `backend-craft` | Его чеклист идемпотентности/транзакций — список обязательных интеграционных тестов. |
| `security-audit` | R2-зона авторизации закрывается тестами до аудита. |
| `code-janitor` | Вычитка мёртвых и дублирующих тестов после стабилизации. |

Скилл не заменяет ручную приёмку и не «доказывает отсутствие багов» — он делает сбои видимыми раньше продакшена.
