# Module 18: Grounded Pricing Tables

> Pricing tables are the most read and most fabricated sections on landing pages. Never invent pricing numbers.

---

## 1. Source-Only Numbers Law

Never fabricate any pricing figure: no invented tier price, quota limit, discount percentage, or `"Save 40%"` badge.

| Data Type | Allowed Source |
| :--- | :--- |
| Prices, currency, billing cycle | User prompt or official product spec |
| Quotas and limits (`seats`, `requests`) | Same verified source |
| Discounts, promos, savings percentages | Confirmed promo rules only |
| Testimonials and ratings | Verified link or brief quote |

If pricing details are missing, ask the user directly. Mark missing numbers with `` `[CLARIFY: price]` `` (or `` `[УТОЧНИТЬ: price]` `` in Russian briefs) so `budget-check.mjs` flags unresolved placeholders before release.

---

## 2. Anatomy of an Honest Plan

Every pricing tier requires five concrete fields:

1. **Price and cycle:** Display exact price and interval (`1 490 RUB / month`). Show honest annual math (`12 490 RUB / year = 1 041 RUB / month`).
2. **Target buyer:** One crisp sentence defining who this tier fits (`"Solo developer running 3–5 production apps"`).
3. **Included capabilities:** List 5–7 concrete, verifiable product features.
4. **Hard limit:** State clearly where the tier caps out (`"Up to 10,000 API requests / month"`).
5. **Action button:** Use one clear Verb + Object CTA (`"Choose Pro"`, never `"Learn more"`).

---

## 3. Clean Table Layout Rules

* **Maximum 3 columns side by side.** A fourth column cramps layouts and collapses poorly at `375px`.
* **Additive feature lists:** Highlight what each higher tier adds above the previous tier instead of repeating long lists.
* **Evidence-based recommendation badge:** Highlight `"Popular"` only when real sales data backs it up; otherwise keep cards neutral.
* **Upfront tax and cancellation terms:** State VAT/tax handling consistently across tiers and show cancellation rules above the fold.
* **Mobile layout:** Stack tier cards in a single vertical column with a clear primary CTA on each card.

---

## 4. Formatting Currency Values

Format money via `Intl.NumberFormat` rather than manual string concatenation:

```js
new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB',
  maximumFractionDigits: 0 }).format(1490); // 1 490 ₽
```

* Keep currency symbols attached to amounts with non-breaking spaces so prices never wrap across lines.
* Display rounded monthly equivalents clearly when billing annually.
* Show strikethrough original prices only for genuine historical baseline pricing.

---

## 5. Pricing Section Handoff Checklist

1. Every price, quota, and discount traces to user input or a source document.
2. Billing intervals and annual math reconcile cleanly without rounding tricks.
3. Every plan states clear limits and a Verb + Object CTA button.
4. At `375px`, cards stack cleanly with `>= 44px` tap targets.
5. Feature comparisons read additively without bloated duplicate bullets.
