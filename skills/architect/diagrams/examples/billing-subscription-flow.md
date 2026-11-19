# Вымышленный пример: подписочный биллинг «Свободно»

> Данные вымышлены; вопросы — типовые для биллинга.

**Вопрос 1 (sequence):** что происходит, когда пользователь жмёт «Оформить подписку»?

```mermaid
sequenceDiagram
  autonumber
  participant U as Пользователь
  participant WEB as Веб
  participant API as Billing API
  participant GW as Шлюз
  participant DB as Postgres
  U->>WEB: «Оформить PRO»
  WEB->>API: POST /checkout {plan}
  API->>GW: charge(2000 RUB)
  alt charge ok
    GW-->>API: ok(payment_id)
    API->>DB: INSERT subscription(status=active)
    API-->>WEB: 200 {subscription_id}
    WEB-->>U: экран «PRO активен»
  else charge failed
    GW-->>API: error(card_declined)
    API-->>WEB: 402 {reason}
    WEB-->>U: «Карта отклонена»
  end
```

**Вопрос 2 (erDiagram):** как связаны подписка и платежи?

```mermaid
erDiagram
  USER ||--o{ SUBSCRIPTION : has
  SUBSCRIPTION ||--|{ PAYMENT : generates
  USER {
    string id PK
    string email
  }
  SUBSCRIPTION {
    string id PK
    string user_id FK
    string plan
    string status
  }
  PAYMENT {
    string id PK
    string subscription_id FK
    int amount_cents
    string status
  }
```

**Решения в тексте** (а не в картинке): схема миграций — `backend-craft`, идемпотентность charge — `backend-craft` модуль, ретраи и алерты — `observe-ops`.
