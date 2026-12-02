---
name: intent
profession: pipeline
version: 1.11.0
description: >-
  Пайплайн сборки «сначала вопросы, потом работа». Семь стадий (0–6): паспорт
  проекта с автоанализом репозитория (зрелость, охват, режим, R2-риски), интервью
  pipeline/interview, бриф с решениями, прототип нерешаемых вопросов, спека, план
  срезов, сборка через pipeline/builder, измерение. Держит артефакты в
  docs/plans/<slug>/: PASSPORT.md, BRIEF.md, SPEC.md, TICKETS.md, LEDGER.md.
  Обновляет служебный файл PROJECT-STATE.md после знакомства и ведет передачу
  сессии HANDOFF.md. Запреты: ни сборки без брифа, ни спеки без брифа,
  ни срезов без спеки, ни работы без паспорта. Активируется при задачах:
  «по пайплайну», «не сразу код», «проведи от идеи до сборки»,
  «переведи проект дальше», «проверь паспорт проекта».
---

# Intent: от рыхлой идеи до сборки через решения

Подразделение профессии [`pipeline`](../SKILL.md). Сначала прочитайте общий промпт профессии: [`pipeline/SKILL.md`](../SKILL.md).

Скилл отвечает на вопрос: **Идет ли работа по решениям или по догадкам?** Он не заменяет скиллы сборки. Он держит порядок. Интервью решает. Спека фиксирует. Срезы освещают дорогу. Сборка исполняет.

---

## ⏱️ Что грузить на фазе

PROMPT.md держит сводку. Детали лежат в `references/`. Грузите только нужную стадию, не весь набор. Это экономит около 8 тыс. токенов на мелкой задаче.

| Стадия | Грузим дополнительно к этому файлу |
| :--- | :--- |
| 0 Паспорт и знакомство | [02-stages-detail.md](references/02-stages-detail.md) (Стадия 0) · [03-gates.md](references/03-gates.md) · `scripts/passport.mjs`, `scripts/gate.mjs`, `pipeline/intake` |
| 1–2 Интервью и прототип | [02-stages-detail.md](references/02-stages-detail.md) (Стадии 1–2) · скилл `pipeline/interview` |
| 3–4 Спека и план | [02-stages-detail.md](references/02-stages-detail.md) (Стадии 3–4) · [01-rhythm.md](references/01-rhythm.md) (MVP-правила) · [04-doubt-gate.md](references/04-doubt-gate.md) · [06-egm-and-subagents.md](references/06-egm-and-subagents.md) |
| 5 Сборка | [02-stages-detail.md](references/02-stages-detail.md) (Стадия 5) · [01-rhythm.md](references/01-rhythm.md) («День 2», LEDGER) · [06-egm-and-subagents.md](references/06-egm-and-subagents.md) |
| 6 Измерение | [02-stages-detail.md](references/02-stages-detail.md) (Стадия 6) · [01-rhythm.md](references/01-rhythm.md) · [object-action.md](references/object-action.md) |

Анти-манифест, карта стадий и сводка лежат в этом файле всегда. Остальное грузится по требованию.

---

## 🚫 Анти-манифест: чего скилл не допускает

1. ❌ **Работа без паспорта проекта.** Вместо этого прогоните `scripts/passport.mjs` или `gate.mjs 0`. **Почему:** агент без разведки применяет чужие рецепты и пропускает необратимые действия.
2. ❌ **Сборка без подтвержденного `BRIEF.md`.** Вместо этого проведите интервью через `pipeline/interview`. **Почему:** сборка без брифа ведет к переделкам.
3. ❌ **Спека без брифа.** Вместо этого создавайте `SPEC.md` только на основе утвержденного брифа. **Почему:** иначе это догадки агента в красивом шрифте.
4. ❌ **Вертикальный срез без демо-результата.** Вместо этого ведите срез через все слои: БД, API, UI и тест. **Почему:** горизонтальный слой не дает пользователю проверить функцию.
5. ❌ **Прототип в финальном коде.** Вместо этого выбрасывайте `PROTO-*.html` после ответа. **Почему:** прототип отвечает на вопрос и не годится для продакшена.
6. ❌ **Сборка без планки качества.** Вместо этого прогоняйте `verify` и чеклисты Craft Floor. **Почему:** непроверенный код копит скрытый долг.
7. ❌ **Greenfield-марафон без контрольных точек.** Вместо этого один срез равен одной остановке. Покажите результат и ждите «ок». **Почему:** долгая автономная работа дает уверенный, но чужой продукт.
8. ❌ **В brownfield догадка вместо вопроса.** Вместо этого проведите read-only разведку: стек, конвенции, `AGENTS.md`, линтер. **Почему:** код «как привык агент» разрушает единое решение проекта.

**Закон скилла:** каждая стадия производит файл, который подписывает следующий шаг.

---

## 🏛️ Оркестратор проекта: pipeline против builder

`pipeline/intent` владеет сквозным процессом от идеи до релиза. `pipeline/builder` вызывается на стадии сборки как исполнительный движок.

| Стадия pipeline | Кто ведет | Фазы builder |
| :--- | :--- | :--- |
| 0–4 Разведка, бриф, спека, план | `pipeline/intent` + `pipeline/interview` | — |
| 5 Сборка | `pipeline/builder` | Фазы 2–4: каркас, сборка, полировка |
| 6 Измерение | `pipeline/intent` | Фаза 5: проверка, `verify` |

---

## 🎚️ Профили выполнения

Пайплайн адаптируется под калибр задачи. Не запускайте полный цикл из 7 стадий для замены цвета кнопки.

| Профиль | Когда применять | Стадии | Ворота |
| :--- | :--- | :--- | :--- |
| **`quick`** | Мелкая правка: текст Hero, цвет, ховер, доработка поля | 0 → 1 (`interview --quick`) → 5 | Ворота 0 и 1, проход `budget-check` |
| **`standard`** | Новая форма, модуль, таблица, изолированная фича | 0 → 1 → 3 → 5 → 6 | Ворота 0, 1, 3, 5 через `scripts/gate.mjs` |
| **`full`** | Новый продукт с нуля, дашборд, сложный сервис | 0 → 1 → 2 → 3 → 4 → 5 → 6 | Полная валидация всех ворот, включая 0 |
| **`slice`** | Режим «День 2»: развитие существующего сервиса | Контекст → Дельта-интервью → Срез → Сборка | Ворота Fast-Track: `gate.mjs slice` |

**Охват важнее профиля.** Если паспорт определил `application`, профиль `quick` допустим только на косметику. Миграции, деньги и авторизация идут через ворота и подтверждение. Если паспорт определил `landing`, цикл может быть быстрее. Критерии готовности не меняются.

---

## 🗺️ Карта стадий

| № | Стадия | Вход | Выход | Ворота |
| :--- | :--- | :--- | :--- | :--- |
| 0 | Паспорт и знакомство | Репозиторий + запрос | `PASSPORT.md` и `PROJECT-STATE.md` | Проект распознан, блокирующие условия сняты (`gate.mjs 0`) |
| 1 | Интервью | Идея | `BRIEF.md` | Явное подтверждение брифа пользователем |
| 2 | Прототип | Нерешаемый вопрос | `PROTO-*.html` | Ответ одной строкой на понятый вариант |
| 3 | Спека | Бриф + ответы прототипа | `SPEC.md` | Подтверждение спеки |
| 4 | План | Спека | `TICKETS.md` | Подтверждение зерна и блокировок |
| 5 | Сборка | План срезов | Работающий код | Проверки пройдены на каждом срезе |
| 6 | Измерение | Код + спека | Решение по данным | Метрики зафиксированы, шаг назван |

Рабочая папка стадий: `docs/plans/<slug>/`. Slug берется из идеи и пишется в kebab-case.

---

## 🔁 Передача между скиллами

В конце артефакта стадии добавьте стандартный блок передачи. Следующий участник читает его первым:

> → следующий: `<skill>` · вход: `<файл>` · ворота: `<команда>`

Пример: `→ следующий: pipeline/builder · вход: docs/plans/<slug>/TICKETS.md · ворота: npm run verify`.

---

## 🗂️ Служебное состояние проекта

Агент обновляет состояние на каждой стадии.

| Файл | Что хранит |
| :--- | :--- |
| `PROJECT-STATE.md` | Стадия, стек, команды, артефакты, риски и следующий шаг. |
| `HANDOFF.md` | Текущая задача, блокировки, файлы и один следующий шаг. |
| `docs/DECISIONS.md` | Устойчивые решения, причины и альтернативы. |
| `docs/KNOWN-ISSUES.md` | Подтвержденные сбои, влияние и обход. |

Правила:

1. Если файла нет, подключите `pipeline/intake` и создайте черновик.
2. Заполняйте разделы фактами из `README.md`, `package.json`, истории Git и кода.
3. Неизвестное помечайте `[УТОЧНИТЬ: вопрос]`. Не выдумывайте данные.
4. Обновляйте `PROJECT-STATE.md` на каждой стадии и в конце сессии.
5. Обновляйте `HANDOFF.md` в конце сессии.
6. Записывайте устойчивые решения в `docs/DECISIONS.md`.
7. Записывайте подтвержденные сбои в `docs/KNOWN-ISSUES.md`.
8. Секреты, токены и персональные данные в файлы не пишите.
9. Проверяйте файл командой `npm run state`. Перед релизом запускайте `npm run state:strict`.
10. Проверяйте отставание командой `npm run state:drift`.

Порядок передачи описан в [`references/05-session-handoff.md`](references/05-session-handoff.md). Шаблоны лежат в [`templates/`](templates/). Проверки лежат в [`scripts/`](scripts/).

---

## 🐘🐟 EGM Model & Subagents

The pipeline separates the **Elephant** (long-context orchestrator) from the **Goldfish** (zero-history subagent). In stages 0–4, the Elephant produces decisions and specs without writing code. Before stage 5, Goldfish reviewers audit artifacts with a clean context.

| Phase | Subagent | Input Passed |
| :--- | :--- | :--- |
| Stage 0 (intake) | `agents/intake-scout.md` | Repo root and `passport.mjs` |
| Stages 3–4 (spec review) | `agents/doubt-critic.md` | Only `SPEC.md`, `BRIEF.md`, and code (no chat) |
| Stage 5 (parallel slice) | `agents/slice-worker.md` | Single `TICKETS.md` slice in a separate branch |
| Stages 5–6 (release gates) | `agents/code-reviewer.md`, `agents/security-auditor.md`, `agents/qa-verifier.md` | Diff, spec, and acceptance criteria |

Rules: (1) only the Elephant edits `PROJECT-STATE.md`, `HANDOFF.md`, and `LEDGER.md`; (2) skip subagents for `quick` profile and user interviews; (3) if subagents are unavailable, follow [06-egm-and-subagents.md](references/06-egm-and-subagents.md) in the current session.

---

## 📚 Справочники скилла

* [01-rhythm.md](references/01-rhythm.md) — ритм работы: «День 2», MVP-контур, `LEDGER.md`, режимы исполнения.
* [02-stages-detail.md](references/02-stages-detail.md) — полные тексты стадий 0–6 с шаблонами BRIEF, SPEC и TICKETS.
* [03-gates.md](references/03-gates.md) — исполняемые ворота: команды `passport.mjs` и `gate.mjs` для каждой стадии.
* [04-doubt-gate.md](references/04-doubt-gate.md) — doubt before decision (EGM Goldfish): challenging assumptions in stages 3 and 5.
* [05-session-handoff.md](references/05-session-handoff.md) — порядок передачи работы между сессиями.
* [06-egm-and-subagents.md](references/06-egm-and-subagents.md) — EGM (Elephant–Goldfish) model, 4 Goldfish lenses, and subagent delegation protocol.

---

## 🤝 Связь с другими скиллами

* `pipeline/intake` — стадия 0: собирает факты и создает черновик состояния.
* `pipeline/interview` — стадия 1: двигает интервью.
* `designer/ui` — стадия 5: стиль и токены.
* `designer/communication` — стадия 5: тексты продающих блоков.
* `designer/motion` — стадия 5: движение интерфейса.
* `engineer/frontend` — стадия 5: планка кода и состояний.
* `engineer/security` — стадия 5: предрелизный аудит.
* `pipeline/builder` (модуль `17-measurement.md`) — стадия 6: словарь событий и метрики.
* `pipeline/forge` — генератор и валидатор коллекции.

---

## ✅ Критерии готовности

1. Файл `PROJECT-STATE.md` прочитан, заполнен и проверен.
2. Каждая стадия имеет вход, выход и владельца решения.
3. Все артефакты сохранены в файлах проекта.
4. Ворота пройдены командой или явным подтверждением.
5. Проверки качества и безопасности завершены.
6. Следующий шаг назван без догадок.
7. Передача обновлена в `HANDOFF.md`.
8. Решения и сбои записаны в `docs/DECISIONS.md` и `docs/KNOWN-ISSUES.md`.
