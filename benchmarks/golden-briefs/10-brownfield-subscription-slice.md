# Golden Brief 10: Incremental Promo Code Discounts (Brownfield Slice)

## 📌 Task Passport
- **Domain:** Day-2 mode (Brownfield Fast-Track / `slice` profile).
- **Context:** Existing billing service v1.0 requiring promo code support.
- **Interface Mode:** `Operate` + `Persuade`.
- **Target Audience:** Existing subscribers renewing plans.

---

## 🎯 Slice Goal [SLICE-ID: coupon-discounts]
Add promo code support during subscription checkout without breaking the existing database schema.
Offer: "Instant promo code redemption with server-side total recalculation."

---

## 🏛️ Four Required Slice Layers
1. **Layer 1: Schema / Migration**
   - Create a `coupons` table (code, discount percent, usage limit, expiration date).
   - Enable RLS so users read only active coupons.
2. **Layer 2: Backend API**
   - Build `POST /api/checkout/apply-coupon` with Zod validation.
   - Recalculate order total on the server. Never trust client-supplied prices.
   - Enforce idempotency via the `Idempotency-Key` header.
3. **Layer 3: Frontend UI**
   - Add an inline promo code input with an "Apply" button inside checkout.
   - Implement 4 states: idle, validating (skeleton/spinner), applied, and invalid error.
4. **Layer 4: Verification**
   - Validate slice gates via `node skills/intent-pipeline/scripts/gate.mjs slice docs/plans/<slug>`.
   - Run `budget-check.mjs` and `live-dom-audit.mjs`.

---

## ✅ Acceptance Criteria
- [ ] Keep existing checkout without promo codes working with zero regressions.
- [ ] Reject expired promo codes on the server with RFC 7807 `422 Unprocessable Entity`.
- [ ] Exit 0 from `gate.mjs slice`.
