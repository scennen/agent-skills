# Модуль 02: Mermaid — рабочие паттерны

## flowchart (LR — ряд | TD — колонка)

```mermaid
flowchart LR
  U[Пользователь] -->|нажимает «Оплатить»| A[Checkout API]
  A -->|charge| P[Платёжный шлюз]
  P -->|успех| DB[(Подписки)]
  P -->|отказ| U
```

Синтаксис: `УЗЕЛ[Текст]` прямоугольник · `УЗЕЛ(Скруглённый)` · `УЗЕЛ((Круг))` · `УЗЕЛ[(Цилиндр — хранилище)]` · `A -->|подпись| B` ребро с лейблом · `subgraph ... end` группировка.

## sequenceDiagram

```mermaid
sequenceDiagram
  autonumber
  participant U as Пользователь
  participant API as Checkout API
  participant GW as Шлюз
  U->>API: POST /checkout
  API->>GW: charge(1000)
  GW-->>API: ok | error
  API-->>U: 200 / 402
```

`participant X as Имя` · `A->>B:` sync · `A-->>B:` return · `Note over A,B:` … · `alt/else/end` ветвление · `loop`.

## erDiagram

```mermaid
erDiagram
  USER ||--o{ SUBSCRIPTION : has
  SUBSCRIPTION ||--|{ PAYMENT : generates
  USER { string email PK string name }
  SUBSCRIPTION { string id PK string plan status }
```

`||--o{` один-ко-многим · `||--||` один-к-одному · `}o--o{` многие-ко-многим. Ключи и типы — в теле `ENTITY { type name PK }`.

## stateDiagram-v2

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> trialing: card_added
  trialing --> active: first_payment
  active --> past_due: charge_failed
  past_due --> active: charge_ok
  past_due --> canceled: retries_exhausted
```

## gantt

```mermaid
gantt
  title Релиз 1.2
  dateFormat YYYY-MM-DD
  section Сборка
  Срез 01 (MVP): a1, 2026-11-16, 3d
  Срез 02 (оплата): after a1, 4d
```

## Проверка рендера

GitHub/GitLab рендерят ` ```mermaid ` сами; локально — предпросмотр IDE или mermaid.live; для SVG/PNG в CI — mermaid-cli (внешний инструмент, по желанию).
