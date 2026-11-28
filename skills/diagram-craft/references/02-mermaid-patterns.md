# Module 02: Mermaid Working Patterns

## flowchart (LR — Row | TD — Column)

```mermaid
flowchart LR
  U[User] -->|clicks Pay| A[Checkout API]
  A -->|charge| P[Payment Gateway]
  P -->|success| DB[(Subscriptions)]
  P -->|decline| U
```

Syntax: `NODE[Text]` rectangle · `NODE(Rounded)` · `NODE((Circle))` · `NODE[(Cylinder — storage)]` · `A -->|label| B` labeled edge · `subgraph ... end` grouping.

## sequenceDiagram

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant API as Checkout API
  participant GW as Gateway
  U->>API: POST /checkout
  API->>GW: charge(1000)
  GW-->>API: ok | error
  API-->>U: 200 / 402
```

`participant X as Name` · `A->>B:` sync · `A-->>B:` return · `Note over A,B:` … · `alt/else/end` branching · `loop`.

## erDiagram

```mermaid
erDiagram
  USER ||--o{ SUBSCRIPTION : has
  SUBSCRIPTION ||--|{ PAYMENT : generates
  USER { string email PK string name }
  SUBSCRIPTION { string id PK string plan status }
```

`||--o{` one-to-many · `||--||` one-to-one · `}o--o{` many-to-many. Place keys and types inside `ENTITY { type name PK }`.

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
  title Release 1.2
  dateFormat YYYY-MM-DD
  section Build
  Slice 01 (MVP): a1, 2026-11-16, 3d
  Slice 02 (billing): after a1, 4d
```

## Render Check

GitHub and GitLab render ` ```mermaid ` natively. Locally, use IDE preview or mermaid.live. For SVG/PNG in CI, use `mermaid-cli` (optional external tool).
