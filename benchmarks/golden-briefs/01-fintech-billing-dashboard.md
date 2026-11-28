# Golden Brief 01: FinTech Billing Dashboard (B2B SaaS)

## 📌 Task Passport
- **Domain:** Financial technology, enterprise subscription management.
- **Interface Mode:** `Operate` (high information density).
- **Design Archetype:** *High-Density Technical* (monospace fonts, strict grids).
- **Target Audience:** Financial controllers, COOs, and accountants.

---

## 🎯 Product Goal
Give finance teams a tool to monitor payments and manage invoices without UI lag.
Offer: "Single financial ledger with 1-click automated payment reconciliation."

---

## 🏛️ Architecture and Data Requirements
1. **Database schema:**
   - Create `tenants`, `subscriptions`, `invoices`, and `idempotency_keys` tables.
   - Enable `ENABLE ROW LEVEL SECURITY` on all tables for tenant isolation.
2. **Transactions and security:**
   - Lock the subscription row during invoice generation with `SELECT ... FOR UPDATE`.
   - Compute prices strictly on the server from the pricing plans table.
   - Support the `Idempotency-Key` header to prevent duplicate charges.
3. **Pagination and performance:**
   - Use keyset cursor pagination (`WHERE (created_at, id) < ($1, $2)`). Forbid `OFFSET`.
   - Apply `tabular-nums` to all financial columns.

---

## 🖥️ UI Requirements
1. **Layout:** Add a sidebar with `Cmd+B` / `Ctrl+B` and a header search with `Cmd+K`.
2. **Four required states:**
   - *Loading:* Show a table skeleton without layout shift.
   - *Empty:* Show a clear screen with a "Create Invoice" button.
   - *Error:* Show an RFC 7807 error message with a "Retry" button.
   - *Success:* Render the invoice ledger with checkboxes and batch actions.
3. **Responsiveness:**
   - On desktop (`pointer: fine`), keep row height at 36px.
   - On mobile (`pointer: coarse`), keep touch targets strictly >= 44x44px.

---

## ✅ Acceptance Criteria
- [ ] Return 0 errors from `budget-check.mjs`.
- [ ] Ensure header totals match table rows mathematically.
- [ ] Open search in 0ms on `Cmd+K` (macOS) and `Ctrl+K` (Windows).
