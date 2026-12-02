# Модуль 04: Сомнение перед решением (EGM Goldfish Doubt Gate)

Уверенность агента не равно корректности: в длинной сессии допущения тихо становятся «фактами». Doubt implements the **EGM (Elephant–Goldfish Model)**: the Elephant retains context, while a zero-memory Goldfish challenges the decision before coding.

## Когда срабатывает (только дорогие решения)

- архитектурные выборы модуля/хранилища/протокола;
- изменения контракта: API наружу, схемы событий, форматы файлов;
- R2-зоны: деньги, auth, схема БД, деплой;
- необратимое или дорогое в откате (миграции данных, публичные имена);
- выбор библиотеки/зависимости с долгоживущими последствиями;
- locking `SPEC.md` and `TICKETS.md` in `standard` and `full` profiles.

Механика, косметика, профиль `quick` — сомнение не нужно.

## Протокол (5 шагов, ≤ 5 мин на обычное решение, ≤ 15 на R2)

1. **One-line decision or spec path.** State the decision in one line, or pass paths to `SPEC.md` and `TICKETS.md`.
2. **Допущения.** Что считаем фактом, не проверив? (3–5 пунктов: «нагрузки будет мало», «потребители читают только API», «БД одна»).
3. **EGM Goldfish review (`agents/doubt-critic.md`).** Spawn `doubt-critic` (or start a fresh chat when subagents are unavailable) with **zero chat history**. Pass only the artifact/decision, assumptions, code paths, and EGM lenses (`zoom-out`, `comprehension`, `codebase-details`, `implementation-readiness`). Require at least 2 concrete attacks before accepting `survives`. Verdicts: `survives` / `wounded` / `dead`.
4. **Ответ.** `survives` → фиксируем как обычно (BRIEF/SPEC/LEDGER). `wounded` → одна ветка `grill-me`: один вопрос с рекомендацией, ответ → в бриф и спеку. `dead` → решение меняется; старый вариант фиксируется в LEDGER как отклонённый с причиной.
5. **Фиксация.** LEDGER.md: decision, assumptions, checked lenses, and Goldfish verdict. Это единственный след того, что выбор был осознанным.

## Анти-паттерны

- Rubber-stamp doubt: approving in 30 seconds without at least two fact-backed attacks.
- Leaking Elephant chat history to the Goldfish reviewer, which restores author bias.
- Сомнение как тормоз: применяется к каждому выбору имени переменной. Нет — только дорогие решения и гейт спеки.
- «Я передумал молча»: смена решения без записи в LEDGER.
- Доверие сомнению одной головы: вердикт `dead` по ощущению, без опоры на допущение/факт — это мнение, а не гейт.

## Связь

Stages 3–4 (spec and plan) — Goldfish review before contract lock and coding; stage 5 (build) — doubt before irreversible steps; LEDGER — verdict log. Full Elephant–Goldfish and subagent protocol: [06-egm-and-subagents.md](06-egm-and-subagents.md).
