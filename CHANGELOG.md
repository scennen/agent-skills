# Changelog

This file follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Added

* Four new skills: `debug-triage`, `code-quality-review`, `diagram-architecture`, and `docs-and-mcp`.

### Changed

* Rewrote root `README.md` for global onboarding across Antigravity, Claude Code, Codex, Cursor, and Gemini CLI.

---

## [1.22.0] — 2026-11-12

### Добавлено

* **Волна 3 — `mcp/agent-skills-mcp/`: MCP-сервер коллекции (stdio, JSON-RPC 2.0, zero-dep).** Инструменты: `list_skills` (каталог JSON), `load_skill` (SKILL.md ± references inline), `run_gate` (строгий allowlist zero-dep гейтов: plan-watch, test-scan, diff-risk-scan, budget-check, dep-audit; аргументы regex-валидируются, `root` абсолютный, без shell, вывод ≤ 16 КБ). Ресурсы `skill://<name>/SKILL.md|README.md|references/<file>.md`. `--selftest` (7 проверок против живого дочернего процесса). Подключение — в `mcp/agent-skills-mcp/README.md`; установка из репозитория, публикация в npm не выполнялась (`private: true`).
* **Волна 4 — Cloudflare Code Mode:**
  * `mcp-builder` (1.0.0 → 1.1.0): новый модуль `references/05-code-mode.md` — Code Mode как способ дотянуться до MCP (TS-типы из inputSchema → единственный code-инструмент → V8-изоляты Workers), два варианта (client-side `@cloudflare/codemode` / server-side `search()`+`execute()`), bindings вместо ключей, лимиты изолята, чеклист внедрения, анти-паттерны (в т.ч. «3-инструментный сервер — невыгодно»), Anthropic code-execution-аналог.
  * `mcp/agent-skills-mcp/codemode/` — README (варианты A/B, деплой на Workers, честные ограничения) и `worker.example.ts` (помеченный пример связки Agents SDK + codemode, НЕ исполняется без зависимостей и workerd).
* Golden: **17 кейсов** (+agent-skills-mcp selftest).

### Изменено

* `package.json`: версия 1.21.0 → 1.22.0.

---

## [1.21.0] — 2026-11-12

### Добавлено

* **`scripts/skills-cli.mjs` — установщик коллекции (волна 2):** `agent-skills list` (каталог с версиями), `install <skill...>|--all` с флагами `--ide gemini|claude|cursor|windsurf|codex|local`, `--target <dir>`, `--force` (авто-детект среды; без перезаписи без `--force`), `doctor <skill>` (ссылки + `--selftest` установленной копии), `--selftest`. Zero-dep, shebang, `--help` вывод встроен. Зарегистрирован в `package.json` как `bin.agent-skills`; добавлен golden-кейс (**16 кейсов**).
* **Публикация:** `package.json` переименован в `@scennen/agent-skills` (имя `agent-skills` на npm занято), добавлены `bin` и `files` (scripts/, skills/, starters/, README/CHANGELOG/LICENSE/AGENTS.md). Пакет остаётся `private: true` — публикацию (`npm publish --access public`) выполняет мейнтейнер вручную.
* **`.github/workflows/release.yml`:** по тегу `v*` — полная проверка (`npm run ci`), сборка `<skill>.tar.gz` на каждый скилл + `agent-skills-all.tar.gz` + `SHA256SUMS.txt`, GitHub Release с заметками из CHANGELOG. Запускается пушем тега — в этой версии workflow не исполнялся.
* README: секция установщика в матрице ИИ-сред (CLI + npx + тарболлы).

### Изменено

* `package.json`: версия 1.20.0 → 1.21.0.

---

## [1.20.0] — 2026-11-12

### Добавлено

* **Автономность скиллов — волна 1 («скилл копируется папкой и работает»):**
  * `evals/golden/copy-out.mjs` — golden-кейс: каждый из 28 скиллов копируется во временный каталог вне репозитория; проверяется, что (а) локальные markdown-ссылки разрешимы ВНУТРИ копии и не выходят за пределы папки, (б) скрипты с известным флагом `--selftest` дают exit 0 из копии. Поймал две неавтономности, обе исправлены.
  * `intent-pipeline` (1.8.0 → 1.9.0) и `product-analyst` (1.0.0 → 1.1.0): `references/object-action.md` — самодостаточное определение словаря событий `object_action` (snake_case, факт не намерение, стабильность имён, без PII). Дальние ссылки в `web-ultimate-builder/references/17-measurement.md` убраны — скиллы больше не требуют соседства с коллекцией.
  * `skill-forge` (1.2.0 → 1.3.0): валидатор получил правило «ссылка выходит за пределы скилла» (any .md в SKILL/README/references/examples) — exit 1.
  * `web-ultimate-builder` (2.3.0 → 2.3.1): убрана абсолютная ссылка `file:///...` (остаток от машины автора) в `07-audit-checklist.md`.
* **README.md: матрица установки по ИИ-средам** (Antigravity/Gemini CLI, Claude Code, Cursor, Windsurf, Codex/AGENTS.md, локальный `.agent/skills/`) и принцип автономности.
* Пометка **maintainer-only** у `skill-forge` и `doc-sync` — в каталоге README и в их README.md: это инструменты гейтов самой коллекции, копировать в пользовательский проект их не нужно. Остальные 26 скиллов автономны.
* `doc-sync` (1.0.0 → 1.0.1): регулярное выражение каталога README расширено — строки вида `| **skill** (…) |` тоже считаются строками скиллов.

### Изменено

* `evals/golden/cases.mjs`: **15 кейсов** (+copy-out). Все зелёные.
* `package.json`: версия 1.19.0 → 1.20.0.

---

## [1.19.0] — 2026-11-10

### Добавлено

* **Пять новых скиллов**
  * `code-review-craft` 1.0.0 — командное код-ревью как гейт: зоны риска (схема/auth/платежи/контракты/конкурентность/ошибки), шкала Critical/Required/Optional/Nit, вердикты approve/request changes, замечания `file:line`. `scripts/diff-risk-scan.mjs` классифицирует дифф по зонам (`--files`, `--base`, `--json`, `--selftest`).
  * `context-craft` 1.0.0 — инженерия контекста агентных коллекций: Progressive Disclosure, бюджет каталога описаний ≤ 15000 (`scripts/budget-check.mjs`, гейт в валидаторе), навигатор фаз, разрезание монолита (case study: intent-pipeline 31.5 → 13.2 КБ), evals/гейты коллекции.
  * `git-craft` 1.0.0 — conventional commits, trunk-based и PR-гигиена (`scripts/pr-size.mjs`, порог ~400 строк), безопасный revert/reflog/bisect, хуки (pre-commit/commit-msg/pre-push).
  * `mcp-builder` 1.0.0 — MCP-серверы (Model Context Protocol): stdio и streamable-HTTP, tools/resources/prompts, JSON Schema-контракты, безопасность (allowlist путей/хостов, секреты env), упаковка (`bin`, `.mcp.json`). `examples/minimal-server.mjs` — рабочий zero-dep stdio-сервер с `--selftest` (рукопожатие + tools/list + tools/call).
  * `document-craft` 1.0.0 — документы без внешних зависимостей: `build-xlsx.mjs` (CSV → .xlsx, формулы, Unicode), `build-docx.mjs`, `build-pptx.mjs` (16:9, «Заголовок|пункты»), `build-pdf.mjs` (A4, Latin-1; кириллица честно заменяется на «?» с предупреждением). Общий `scripts/lib/zip.mjs` (deflate), selftest у каждого генератора. Формат проверен независимыми парсерами (python zipfile/ElementTree).
* **`test-craft` (1.1.0 → 1.2.0):** `references/08-tdd-loop.md` — цикл red → green → refactor, characterization-тесты для легаси, границы применимости; `templates/tdd-task.md`.
* **`release-conductor` (1.0.0 → 1.1.0):** `references/01-ci-cd-gates.md` дополнен проектированием контура — fail fast, кэш по lockfile, матрицы «по контракту», OIDC-секреты, branch protection, карантин флаки, эталонный скелет GitHub Actions, метрики здоровья CI.
* **`diagram-craft` 1.0.0 — новый скилл:** диаграммы как код (Mermaid/Graphviz): выбор типа по вопросу читателя (flowchart / sequence / erDiagram / stateDiagram / gantt), ≤ 15–20 узлов, подписанные рёбра, одно направление, ≤ 2 цвета; `scripts/diagram-skeleton.mjs` — zero-dep генератор скелетов (`--type`, `--title`, `--selftest`, 5 типов). Связка с intent-pipeline (стадии 3–4), doc-sync (свежесть). `references/`: выбор типа, паттерны Mermaid, стиль и качество, типовые провалы; пример sequence + ER для вымышленного подписочного биллинга.
* **`code-janitor` (1.0.1 → 1.1.0): волна 1 — модуль «YAGNI-гейт до кода»:** `references/05-yagni-gate.md` — лестница «нужно ли вообще → есть в проекте → закрывает зависимость/stdlib → минимальное решение»; `templates/yagni-check.md` (чеклист до кода).
* **`intent-pipeline` (1.7.0 → 1.8.0): волна 1 — модуль «Сомнение перед решением»:** `references/04-doubt-gate.md` — fresh-context опровержение решения ДО фиксации (стадии 3 и 5): решение в одну строку → допущения → вердикты survives/wounded/dead → wounded/dead в `grill-me`; заметки в `02-stages-detail.md` на стадиях 3 и 5.
* **`test-craft` (1.2.0 → 1.3.0): волна 1 — модуль «Договор качества»:** `templates/constraints.md` (CONSTRAINTS.md — 3–5 порогов с владельцем + правила ослабления только через PR), `references/09-constraints-contract.md`, `scripts/plan-watch.mjs` — zero-dep детектор ослабления планки в диффе: SUPPRESS (@ts-ignore/eslint-disable/nolint), TEST-WEAKEN (.only/.skip/.todo), BAR-LOWERED (падение чисел в строках порогов), TEST-DELETED, ASSERT-STRIPPED; `--selftest`, `--json`, `--staged`, `--against <rev>`.
* **`persuade-landing` (1.1.0 → 1.2.0): волна 1 — humanizer:** `references/01-humanizer-checklist.md` — каталог частотных AI-отпечатков с заменами («является», «стоит отметить», пустые зачины, правила трёх, фальшивый параллелизм и др.) и humanizer-чеклист из 10 пунктов перед публикацией; прогон после §2 «Движок текста» до §3 (SEO).

### Изменено

* Корневой `README.md`: каталог +6 строк с версиями, «# 28 скиллов коллекции», покрытие цикла (Код-ревью / Агентная инженерия / Документы / Диаграммы).
* `evals/triggers.json`: 28 скиллов / **168 тестов** (+36). `evals/golden.mjs`: **14 кейсов** (+5 selftest новых инструментов).
* Бюджет каталога descriptions: **проверено повторно** (28 скиллов, ≤ 15000).
* `package.json`: версия 1.18.0 → 1.19.0.

### Ограничения (честно)

* `document-craft`: кириллица в PDF не поддерживается (Latin-1; для русского — DOCX → LibreOffice). DOCX без таблиц/картинок; XLSX без стилей; PPTX — два textbox на слайд. Это осознанный минимум для «данных → людям», не замена редакторам.
* `git-craft` и `mcp-builder` не исполняют команды в чужих репозиториях (pr-size только читает `git numstat`).

---

## [1.18.0] — 2026-11-10

### Добавлено

* **`intent-pipeline` (1.6.0 → 1.7.0): контекстная архитектура скилла.** SKILL.md ужат с 31.5 КБ до 13.2 КБ — остались сводка, анти-манифест, профили, карта стадий и навигатор «Что грузить на фазе» (7 стадий → минимальные секции references). Детали вынесены в справочники: `references/01-rhythm.md` («День 2», MVP-контур, LEDGER, режимы), `references/02-stages-detail.md` (полные стадии 0–6 с шаблонами), `references/03-gates.md` (команды ворот). Поведенческий контракт сохранён дословно; навигатор ведёт по фазам вместо загрузки всего скилла.
* **`web-ultimate-builder` (2.2.1 → 2.3.0):** навигатор «Что грузить на фазе» — 6 фаз, подсказка модулей вместо чтения 19 в начале задачи.
* **`security-audit` (1.1.1 → 1.2.0):** фильтр применимости (3 вопроса) до 34 правил — статика/лендинг без форм/docs-правка покрываются чеклистом «применимость: PASS», полный аудит только при наличии auth/PII/секретов, денег/миграций или публичного входа.
* **Условный артефакт стадии 2 (intent-pipeline):** вопрос не про UI → PROTO-контракт (2–3 варианта + вывод состояния) вместо выдуманного HTML; прототип неприменим → `PROTO-SKIPPED.md` с причиной. Пустой прототип хуже отказа.
* **`skill-forge` (1.1.0 → 1.2.0):** валидатор дополнен проверкой бюджета каталога descriptions (сумма ≤ 15000 символов, сейчас 12138) и байт-сверкой канона `AGENTS.md` с копией в `web-ultimate-builder`. Опциональный ключ frontmatter `loadWhen` (формат `stage:0..6, phase:<slug>`) — валидируется при наличии; задел для инструментальных маршрутизаторов.
* `object_action` — объявлена каноническая схема (`web-ultimate-builder/references/17-measurement.md`); остальные документы ссылаются на неё (intent-pipeline стадия 6, product-analyst), а не пересказывают.
* `README.md`: секция «Контуры коллекции» — `benchmarks/` и `evals/` помечены maintainer-only, исполнительные агенты их в контекст задачи не загружают.

### Изменено

* `package.json`: версия 1.17.0 → 1.18.0.

---

## [1.17.0] — 2026-11-10

### Добавлено

* **`test-craft` (1.0.0 → 1.1.0): полный контур QA.**
  * `references/05-regression-testing.md` — регрессионное тестирование: regression pack (10–30 критических сценариев), ratchet покрытия изменённых файлов, golden-артефакты, когда полная/селективная регрессия.
  * `references/06-load-and-performance.md` — нагрузочное тестирование: профили smoke/load/stress/spike/soak, метрики (RPS, p50/p95/p99, error rate, saturation), R2-безопасность прогона (чужая нагрузка — только с согласия владельца).
  * `references/07-bug-fixing.md` — протокол исправления багов: минимальный repro → классификация SEV → диагноз → минимальный фикс → регрессионный тест → verify; SEV1/SEV2 — LEDGER.md/postmortem.
  * `scripts/load-check.mjs` — zero-dep нагрузочный зонд (смоук): RPS, латентность, статусы; отказ по внешним хостам без `--allow-prod`; `--selftest` (используется в behavioral evals).
  * `templates/bug-report.md` — канонический баг-репорт с чеками SEV и verify.

### Изменено

* Вектор `test-craft` дополнен видами тестирования и баг-фиксом; корневой `README.md`: строка каталога 1.1.0, матрица «Тесты и QA» с явными границами (UI — verify-browser, безопасность — security-audit).
* `evals/golden.mjs`: +1 кейс (`load-check --selftest`) — всего 9.
* `package.json`: версия 1.16.0 → 1.17.0.

---

## [1.16.0] — 2026-11-10

### Добавлено

* **Новый скилл `product-analyst` (1.0.0): аналитика требований и ТЗ.**
  * Сбор функциональных и нефункциональных требований с критериями приёмки (производительность, доступность, безопасность, масштаб, соответствие регламентам): MoSCoW, протокол противоречий (решение владельца), трассировка «требование → история → тест».
  * Продуктовая аналитика: воронки, retention-когорты, CAC/LTV, NPS/CSAT; правило «метрика → решение» (Continue/Pivot/Scale/Kill); словарь событий `object_action` до кода.
  * Документирование: канонический шаблон ТЗ с метриками и критериями приёмки, user stories по INVEST, roadmap Now/Next/Later с вехами и kill/scale-критериями, реестр требований.
  * Пример вымышленного ТЗ сервиса бронирования переговорок.

### Изменено

* Корневой `README.md`: `product-analyst` в каталоге и дереве (22 скилла), строка «Требования и ТЗ» в матрице покрытия цикла.
* `package.json`: версия 1.15.0 → 1.16.0.
* `evals/triggers.json`: 21 → 22 скилла, 126 → 132 триггерных теста.

---

## [1.15.0] — 2026-11-10

### Добавлено

* **Новый скилл `hypothesis-forge` (1.0.0): спрос до кода.**
  * Customer development по JTBD: правила интервью о прошлом, скрипт из 8 вопросов, синтез сигналов (частота, ущерб, костыли, цитаты).
  * Карточка ценности (Value Proposition): сегмент/ситуацию-боль/выгода/альтернатива/доказательство, проверяется словами клиентов.
  * Эксперименты спроса без кода: fake door, waitlist, smoke-лендинг, concierge/wizard-of-oz, опрос ≥30 — каждый с заранее записанными kill/pivot/continue.
  * Определение MVP: минимальный сквозной путь, осознанные исключения, критерии результата; артефакт HYPOTHESIS.md в `docs/plans/<slug>/`.
  * Пример вымышленной пекарни «Корка» (гипотеза → smoke-лендинг → MVP-критерии).

### Изменено

* **`intent-pipeline` (1.5.0 → 1.6.0): MVP-контур.** Раздел «🚀 MVP в пайплайне»: спека (стадия 3) обязана содержать `## MVP`, срез 01 — минимальный сквозной путь для реального пользователя, измерение стадии 6 сверяется против критериев MVP; ворота 3 мягко предупреждают об отсутствии раздела (не блокируют). Пример `docs/plans/example-feature/SPEC.md` дополнен разделом MVP.
* **`intent-pipeline` README** и каталог: синхронизированы с 1.6.0.
* Корневой `README.md`: `hypothesis-forge` в каталоге и дереве (21 скилл), матрица покрытия цикла (Discovery), `intent-pipeline` 1.6.0.
* `package.json`: версия 1.14.0 → 1.15.0.
* `evals/triggers.json`: 20 → 21 скилл, 120 → 126 триггерных тестов.

---

## [1.14.0] — 2026-11-10

### Добавлено

* **Шесть новых скиллов — цикл разработки закрыт полностью (каталог 14 → 20):**
  * `test-craft` (1.0.0) — тестирование сервисов, кода и дизайна: матрица рисков (деньги → авторизация → данные первыми), пирамиды по типу продукта (landing / web-app / backend-api / library), zero-dep сканер качества `test-scan.mjs` (тесты без ассертов, `.skip`/`.only`, sleep-ожидания, snapshot, пустые catch, общее изменяемое состояние), ворота перед мержем.
  * `release-conductor` (1.0.0) — релизы и CI/CD: ворота `release-check.mjs` (semver, CHANGELOG против версии, чистота дерева), превью-окружения, expand-contract миграции, release notes с обязательным планом отката и стоп-правилами.
  * `observe-ops` (1.0.0) — эксплуатация и наблюдаемость: SLO и error budget, логи/метрики/трейсы по ролям, алерты-симптомы с runbook'ами, postmortem без blame.
  * `doc-sync` (1.0.0) — актуальность документации: `doc-drift.mjs` проверяет каталог против frontmatter, «# N скиллов» против факта, ссылки, CHANGELOG против package.json; exit 1 при дрейфе; подключён к CI.
  * `dep-hygiene` (1.0.0) — гигиена зависимостей: `dep-audit.mjs` (lockfile, exact-пины, расщепление версий root/workspaces), свежесть и уязвимости (сетевой проход), лицензии и дисциплина новых зависимостей.
  * `discovery-scout` (1.0.0) — discovery до интервью: карточка исследования (аудитория, альтернативы, ценовые ориентиры), 6 сигналов жизнеспособности, канонический DISCOVERY.md ≤ 1 экрана.
* **`evals/golden.mjs` + `evals/golden/` — behavioral golden-evals.** В отличие от триггерных тестов проверяют поведение скриптов: линтеры и сканеры должны ловить плохое и пропускать хорошее (8 кейсов: test-scan, lint-prompt, dead-scan, doc-drift, release-check, dep-audit). Подключены в `npm run ci` и CI GitHub Actions.
* **Root README: раздел «Покрытие цикла разработки»** — матрица фаза × скилл; каталог и дерево обновлены (20 скиллов).

### Изменено

* **`intent-pipeline` (1.4.0 → 1.5.0):** журнал LEDGER.md (append-only остановки и решения между сессиями, запись после каждого среза) и стандартный блок «передача между скиллами» (`→ следующий: <skill> · вход: <файл> · ворота: <команда>`).
* **`skill-forge` (1.0.0 → 1.1.0):** валидатор проверяет, что скрипты скиллов zero-dep (только `node:` и относительные импорты; изолированные пакеты с собственным package.json, как `verify-browser`, исключены).
* **`security-audit` (1.1.0 → 1.1.1), `code-janitor` (1.0.0 → 1.0.1):** потребление PASSPORT.md — R2-зоны паспорта задают порядок прохода и стоп-правила.
* **Пасспорт как общий контракт:** `test-craft`, `release-conductor`, `security-audit` и `code-janitor` первым делом читают `docs/plans/<slug>/PASSPORT.md`.
* **CI (`.github/workflows/ci.yml`):** добавлены шаги behavioral golden-evals и гейт дрейфа документации (`npm run drift`).
* `package.json`: версия 1.13.0 → 1.14.0; новые команды: `test:scan`, `test:golden`, `drift`, `release:check`, `dep:audit`; `npm run ci` = validate + test:scripts + test:golden.
* `evals/triggers.json`: 14 → 20 скиллов, 84 → 120 триггерных тестов (120/120 ✅).

---

## [1.13.0] — 2026-11-10

### Добавлено

* **`intent-pipeline` (1.3.0 → 1.4.0): паспорт различает охват и режим исполнения.**
  * Охват (`scale`): `landing` (бэкенд, БД, платежи, авторизация не обнаружены) или `application` (есть бэкенд/БД/платежи/миграции). От охвата зависит цена ошибки: для приложения `quick` допустим только на косметику.
  * Режим (`mode`): `greenfield` (стадии empty|idea|prototype — постепенно, один срез = одна остановка с показом результата) или `brownfield` (mvp|production|brownfield — read-only разведка, фиксация существующих решений в PASSPORT.md, вопрос вместо догадки, код в стиле существующего).
  * Паспорт детектит обнаруженные конвенции репозитория (AGENTS.md, конфиги линтера и tsconfig, Tailwind, components/) и записывает их в PASSPORT.md как «существующие решения».
  * Анти-манифест дополнен запретами greenfield-марафона без контрольных точек и догадок в brownfield; режимы описаны в SKILL.md («Режимы исполнения») и README скилла.

### Изменено

* Корневой `README.md`: каталог — `intent-pipeline` 1.4.0.
* `package.json`: версия 1.12.0 → 1.13.0.

---

## [1.12.0] — 2026-11-10

### Добавлено

* **`intent-pipeline` (1.2.0 → 1.3.0): стадия 0 «Паспорт проекта» (`scripts/passport.mjs`).**
  * Автоанализ репозитория перед любыми работами: git (коммиты, возраст, контрибьюторы, теги, грязное дерево), стек и CI (package.json и зависимости, фреймворки, GitHub Actions, Docker, конфиги деплоя, миграции, платежи, аутентификация), артефакты процесса (`docs/plans/`, README, CHANGELOG), состояние кода (исходники, тесты, плотность маркеров незавершённой работы).
  * Вердикт двух слоёв: мягкая адаптация (рекомендация профиля `quick|standard|full|slice` и автономии `none|restricted|guarded|greencard`) и блокирующие ворота авто-режима (нет контроля версий; репозиторий не распознан; прод-признаки без тестов и CI). Мягкий слой работает всегда, жёсткий — только при опасных сочетаниях сигналов.
  * Код возврата: 0 — авто-режим допустим, 1 — заблокирован, 2 — ошибка использования. Флаг `--json` для машинной обработки, `--write <dir>` — запись PASSPORT.md.
  * Ворота стадии 0 в `scripts/gate.mjs` (ключ `0`): пишут PASSPORT.md в папку плана и падают при блокирующем вердикте.
  * Документация: SKILL.md (7 стадий, 2 слоя решения, примеры), README.md скилла, пример `docs/plans/example-feature/PASSPORT.md` (вымышленные факты).

### Изменено

* Корневой `README.md`: каталог и дерево архитектуры — `intent-pipeline` 1.3.0.
* `package.json`: версия 1.11.0 → 1.12.0, добавлен скрипт `passport`.

---

## [1.11.0] — 2026-11-10

### Добавлено

* **Новый скилл `prompt-compiler` (`skills/prompt-compiler/`): из сырого запроса в боевой промпт.**
  * Превращает неподробное описание (например, «сделай сайт») в структурированный промпт из 12 секций: роль, контекст, цель, аудитория, область, требования, ограничения, допущения, измеримые критерии приёмки, формат результата, план проверки, запреты.
  * Разбор неоднозначности по 8 классам (`references/01-ambiguity-classes.md`) и матрица «спросить / предположить с маркером».
  * Протокол вопросов (`references/03-questioning-protocol.md`): не больше 4 вопросов за раунд, развилки с рекомендацией, режим «не знаю → дефолт с маркером», запрет третьего раунда. Глубокие развилки делегируются в `grill-me`.
  * `scripts/lint-prompt.mjs` — линтер скомпилированного промпта: 12 обязательных секций, непустота каждой, запрет плейсхолдеров `<...>`, проверка измеримости критериев приёмки. Код возврата 1 при нарушениях.
  * Канонический шаблон `templates/compiled-prompt.md` и полный разобранный пример компиляции (`examples/coffee-landing.md`).
  * Запись в `evals/triggers.json`; npm-команда `npm run lint-prompt`.
* Корневой `README.md`: каталог и дерево архитектуры обновлены (14 скиллов).

### Изменено

* `package.json`: версия 1.10.0 → 1.11.0, добавлен скрипт `lint-prompt`.

---

## [1.10.0] — 2026-11-10

### Добавлено

* **Новый скилл `code-janitor` (`skills/code-janitor/`): периодическая уборка кодовой базы.**
  * Закон скилла: агрессивность намерения + безопасность исполнения. Скилл убирает мёртвое, схлопывает дублирование и переписывает сложное в простое по протоколу из 7 шагов.
  * `scripts/dead-scan.mjs` — автоскан кандидатов без зависимостей: сиротские файлы (0 входящих импортов), экспорты без обращений вне файла, зависимости без импортов и упоминаний. Ничего не удаляет; флаги `--json` и `--strict` для CI.
  * Уровни риска R0/R1/R2 в `references/03-safe-deletion-protocol.md`: R0 удаляется автономно, R1 — с уведомлением, R2 (публичные API, миграции, ключи, платежи) — только после явного подтверждения владельца.
  * 12 приёмов упрощения (`references/02-simplification-moves.md`) и плейбук поиска мёртвого кода по слоям: файлы, экспорты, компоненты, роуты, зависимости, CSS (`references/01-dead-code-playbook.md`).
  * Свипер дублирования и лишних вызовов API/кеша (`references/04-redundancy-sweeper.md`).
  * Формат отчёта по проходу уборки (`templates/cleanup-report.md`) с метриками до/после.
  * Запись в `evals/triggers.json`; npm-команда `npm run janitor`.
* Корневой `README.md`: каталог и дерево архитектуры обновлены (13 скиллов).

### Изменено

* `package.json`: версия 1.9.0 → 1.10.0, добавлен скрипт `janitor`.

---

## [1.9.0] — 2026-11-10

### Исправлено

* **`backend-craft` (1.1.0 → 1.2.0): уникальная нумерация модулей `references/`.**
  * Пять полных модулей переехали с префиксов 01–05 на 07–11 (`07-idempotency-and-transactions.md` … `11-saas-schema-blueprints.md`). Заголовки «Модуль NN» синхронизированы с новыми именами.
  * `SKILL.md`-навигатор теперь ссылается на все 11 модулей вместо шести; README описывает фактическую структуру скилла (`templates/`, `backend-check.mjs`, `db-audit.sql`, `backend-antipatterns.csv`).
* **Корневой `README.md` синхронизирован с релизом 1.8.0.**
  * В каталог и в дерево архитектуры добавлен `asset-pipeline` (12 скиллов вместо 11).
  * Версии в таблице каталога выровнены с frontmatter: `backend-craft` 1.0.0 → 1.2.0, `web-ultimate-builder` 2.2.0 → 2.2.1.
* **`web-ultimate-builder` (2.2.0 → 2.2.1): локальный `AGENTS.md` синхронизирован с каноническим корневым файлом.**
  * Восстановлен пункт про `gitleaks` и `npm audit` (пункт 9 раздела безопасности). Файлы теперь идентичны.
* **`evals/run.mjs`: честная оценка триггеров вместо фиктивной.**
  * Позитивный тест требует не менее 2 различных значимых основ промпта в `SKILL.md` (раньше — одно любое подстрочное совпадение).
  * Негативный тест больше не считается пройденным автоматически: проверяется коллизия промпта с frontmatter `description`. Основы, встречающиеся не менее чем в 8 из 12 скиллов, считаются неселективными и исключаются из проверки.
  * Код возврата теперь 1 при любом проваленном тесте (раньше — всегда 0).
  * Токенизация: основы по первым 6 символам слов, стоп-слова отбрасываются.

### Изменено

* `package.json`: версия 1.8.0 → 1.9.0.

---

## [1.8.0] — 2026-11-10

### Added

* `asset-pipeline` skill for responsive AVIF/WebP generation (`sharp`) and license manifest checks.
* `verify-browser` isolated Playwright + Axe (`WCAG 2.2 AA`) audit package.
* `backend-antipatterns.csv`, `db-audit.sql`, six backend reference modules, and price-tampering tests.
* Trigger evaluation suite (`evals/triggers.json`, `evals/run.mjs`) and `budget-check.mjs` fixture tests.
* `contrast.mjs` for OKLCH relative luminance contrast verification.

### Improved

* Harmonized `persuade-landing`, `grill-me`, `motion-tactile`, and `design-intelligence` rules and `[CLARIFY]` discipline.
* Upgraded `budget-check.mjs` v2 with `budget-ignore` rules, `focus-removed`, `lcp-lazy`, and `--release` checks.
* Added `--diverse` seeded candidate selection and `cyrillic` font filtering in `search.mjs`.
* Enforced Jaccard trigger overlap checks (`<= 0.35`) and description length limits in `validate.mjs`.
* Unified `package.json` scripts (`ci`, `test:scripts`, `verify:static`, `verify:browser`, `release`, `contrast`).

---

## [1.7.0] — 2026-11-09

### Added

* `starters/static-starter` (HTML5 + Tailwind) and `starters/app-starter` (React 18 + TypeScript).
* Three backend templates: `order-payment-flow.ts`, `presigned-file-upload.ts`, and `transactional-outbox.ts`.
* Ten golden benchmark briefs and `measure-tokens.mjs` context usage tool.
* `backend-check.mjs` static SQL/API analyzer and `search.mjs --schema` SQL generator.
* Chart selection catalog `operate-app/data/charts.csv`.

### Improved

* Added nested radius, ASD-STE100 prose, banned CTA, and URL state-sync checks to `budget-check.mjs`.
* Clarified `intent-pipeline` vs. `web-ultimate-builder` hierarchy and added `FAST-SLICE` routing.

---

## [1.6.0] — 2026-11-09

### Added

* `backend-craft` skill (`1.0.0`) with `backend-patterns.csv` and `schema-archetypes.csv`.
* JSX/TSX/Vue scanning in `budget-check.mjs`.
* `prose-check.mjs` ASD-STE100 linter and `live-dom-audit.mjs` geometry checker.
* Brownfield `slice` mode in `intent-pipeline` and RLS/validation checks in `security-audit`.

---

## [1.5.0] — 2026-11-09

### Added

* Unified `verify.mjs` pipeline, `security-audit/scripts/check.mjs` (`SEC-01..34`), and `gate.mjs`.
* `eval-skill.mjs` trigger evaluator, `19-assets-guide.md`, and 59-rule landing checklist.

### Improved

* Added Safe/Bold/Wildcard archetypes, OKLCH fallbacks, Cyrillic font badges, and `prefers-reduced-motion` rules.

---

## [1.4.0] — 2026-11-09

### Added

* `operate-app` skill (`1.0.0`), Stage 6 measurement in `intent-pipeline`, and `sync-data.mjs`.

### Fixed

* Harmonized source-only metrics, touch density (`44x44px`), transition allowlists, and `event.code === 'KeyK'` hotkeys.

---

## [1.3.0] — 2026-11-08

### Added

* Browser QA (`16-browser-qa.md`), measurement (`17-measurement.md`), pricing (`18-pricing-tables.md`), and `budget-check.mjs`.

---

## [1.2.0] — 2026-11-07

### Added

* Decision layer before coding: `grill-me` and `intent-pipeline`.

---

## [1.1.0] — 2026-11-07

### Added

* Six specialist skills (`design-intelligence`, `frontend-craft`, `motion-tactile`, `persuade-landing`, `security-audit`, `skill-forge`).
* Five reference modules (`11`–`15`), `validate.mjs`, `new-skill.mjs`, RFC4180 `search.mjs`, `LICENSE`, and CI workflow.

### Fixed

* Corrected catalog count (`13`), added MIT `LICENSE`, and fixed RFC4180 CSV quote escaping.

---

## [1.0.0] — 2026-11-07

### Added

* Initial release with `web-ultimate-builder` (`2.0.0`), 10 reference modules, 13 CSV catalogs, and `search.mjs`.
