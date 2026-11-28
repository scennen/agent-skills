# Fictional Example: "Svobodno" Subscription Billing

> The data is fictional; the questions are typical for billing systems.

**Question 1 (sequence):** What happens when the user clicks "Subscribe"?

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant WEB as Web
  participant API as Billing API
  participant GW as Gateway
  participant DB as Postgres
  U->>WEB: "Subscribe to PRO"
  WEB->>API: POST /checkout {plan}
  API->>GW: charge(2000 RUB)
  alt charge ok
    GW-->>API: ok(payment_id)
    API->>DB: INSERT subscription(status=active)
    API-->>WEB: 200 {subscription_id}
    WEB-->>U: screen "PRO active"
  else charge failed
    GW-->>API: error(card_declined)
    API-->>WEB: 402 {reason}
    WEB-->>U: "Card declined"
  end
```

**Question 2 (erDiagram):** How do subscriptions and payments relate?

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

**Decisions in text** (not in the image): migration schema belongs in `backend-craft`, charge idempotency in `backend-craft` module, and retries/alerts in `observe-ops`.
