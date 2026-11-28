# Backend Craft: Data Architecture, APIs, and Reliability

`backend-craft` provides engineering standards, SQL archetypes, and TypeScript templates for resilient backend services, data models, and transactional APIs.

It eliminates the gap between frontend state expectations and server reliability under concurrent load.

---

## 🎯 Core Focus Areas

* **Double-Spend Protection:** Require `Idempotency-Key` headers on all mutating endpoints.
* **Large-Table Performance:** Replace `OFFSET` with `(created_at, id)` keyset cursor pagination.
* **Transactional Safety:** Use sorted `SELECT ... FOR UPDATE ORDER BY id` to prevent races and deadlocks.
* **Standardized Errors:** Return RFC 7807 `application/problem+json` responses mapped to six UI states.
* **Optimistic Concurrency:** Enforce `version = version + 1` checks to prevent lost updates.
* **N+1 Prevention:** Load related records in single batch queries instead of loops.

---

## 🛠️ Directory Structure

```
skills/backend-craft/
├── SKILL.md                               # Core laws, anti-manifest, and asset index
├── README.md                              # This guide
├── data/
│   ├── backend-antipatterns.csv           # 12 stack-scoped backend anti-patterns
│   ├── backend-patterns.csv               # Curated architectural pattern catalog
│   └── schema-archetypes.csv              # Production PostgreSQL schema archetypes
├── references/
│   ├── 01-data-model.md                   # Data modeling, FK indexes, RLS, SaaS schemas
│   ├── 02-transactions-races.md           # Row locks and optimistic concurrency control
│   ├── 03-idempotency.md                  # Mutation idempotency and webhook deduplication
│   ├── 04-authz-idor.md                   # IDOR protection and server authorization
│   ├── 05-queries.md                      # Keyset pagination, anti-N+1, partial indexes
│   ├── 06-jobs-timeouts.md                # Async queues and Transactional Outbox
│   └── 07-error-contracts-and-rfc7807.md  # RFC 7807 format and UI state mapping
├── scripts/
│   ├── backend-check.mjs                  # Static analyzer for SQL and API routes
│   ├── db-audit.sql                       # Audit query for missing RLS and FK indexes
│   └── search.mjs                         # Offline catalog search engine
└── templates/
    ├── order-payment-flow.ts              # Transactional order, payment, and HMAC webhook
    ├── presigned-file-upload.ts           # S3/R2 upload with Magic Bytes verification
    ├── price-tampering.test.ts            # Integration test for server price calculation
    └── transactional-outbox.ts            # SKIP LOCKED event outbox dispatcher
```

---

## ⚡ Quick Start

```bash
# 1. Search architectural patterns and anti-patterns
node skills/backend-craft/scripts/search.mjs "idempotency transaction" --domain backend
node skills/backend-craft/scripts/search.mjs "OFFSET" --domain antipatterns

# 2. Generate SQL schema and RLS policy templates
node skills/backend-craft/scripts/search.mjs "billing" --schema

# 3. Run static analysis on project SQL migrations and API routes
node skills/backend-craft/scripts/backend-check.mjs src/
```
