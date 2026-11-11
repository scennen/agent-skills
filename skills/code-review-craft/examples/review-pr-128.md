# Вымышленный пример: ревью PR #128 — «Добавить промокоды в оплату»

> Данные вымышлены; PR, файлы и решения не существуют.

## Шаг 1. Контекст

Описание PR: «купоны -10% и -500 ₽ на подписку, один раз на пользователя». Тикет: BILL-88. CI зелёный.

## Шаг 2. Дифф-разведка

```
$ node skills/code-review-craft/scripts/diff-risk-scan.mjs . --files \
  src/billing/promo.ts src/billing/charge.ts migrations/2026_11_promo.sql
3 зоны: schema(миграция), payments, public-contract(ответ /api/checkout)
Глубина: полная по зонам 1+3, контрактная по 4
```

## Шаг 3–4. Находки

**`src/billing/charge.ts:87` — Required.** Скидка вычисляется в `f64` и округляется через `as i64`. Деньги обязаны быть в целых; округление процента подразумевает явное правило (banker's rounding у нас в `money.ts`).
Предложение: `applyDiscount(cents: number, pct: number): number` из существующего модуля денег.

**`src/billing/promo.ts:41` — Required.** Применение купона без идемпотентного ключа: ретрай запроса спишет скидку дважды в логах как два события `promo_applied`.
Предложение: уникальное ограничение `(user_id, promo_id)` в миграции + игнорирование дубликата на ошибке.

**`migrations/2026_11_promo.sql:3` — Optional.** `NOT NULL` без `DEFAULT` на 200k строк — на проде это rewrite под блокировкой; в 12:00 пик. Перенести в окно или сначала nullable + backfill.

**`src/billing/promo.ts:12` — Nit.** Имя `tmp` в разборе кода скидки.

## Шаг 5. Вердикт

`request changes` — блокеры: округление денег (Required), идемпотентность промо (Required). Optional миграцию перенести или сделать в два шага.

Оформлено по [templates/review-comment.md](../templates/review-comment.md); итог — по [templates/review-report.md](../templates/review-report.md).
