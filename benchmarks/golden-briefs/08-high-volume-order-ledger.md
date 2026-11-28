# Golden Brief 08: High-Volume Order Ledger (High-Volume Ledger)

## 📌 Task Passport
- **Domain:** FinTech, trading, high-volume transaction accounting.
- **Interface Mode:** `Operate`.
- **Design Archetype:** *High-Density Technical*.
- **Target Audience:** Traders, risk managers, and clearing operators.

---

## 🎯 Product Goal
Display and filter hundreds of thousands of transactions without frame rate drops (FPS = 60).
Offer: "Continuous order stream with sub-millisecond filtering and cursor-based scrolling."

---

## 🏛️ Architecture and Data Requirements
1. **Keyset pagination:**
   - Add a composite index: `CREATE INDEX idx_orders_feed ON orders (created_at DESC, id DESC)`.
   - Write queries strictly as: `WHERE (created_at, id) < ($cursor_time, $cursor_id) LIMIT 50`.
2. **Optimistic locking and races:**
   - Track entity versions with `version`: `UPDATE orders SET status = $1, version = version + 1 WHERE id = $2 AND version = $3`.
   - Return `409 Conflict` on version mismatch.
3. **Error standard:**
   - Format all error responses strictly as RFC 7807 Problem Details.

---

## 🖥️ UI Requirements
1. **Tabular figures:**
   - Apply `tabular-nums` to prevent digit jitter during live quote updates.
   - Right-align numbers and left-align text.
2. **Zero jank:**
   - Forbid layout reflow during live data updates.

---

## ✅ Acceptance Criteria
- [ ] Pass pagination queries across 100,000 rows with 0 errors.
- [ ] Keep table render time under 16ms per frame.
- [ ] Pass `budget-check.mjs` with exit code 0.
