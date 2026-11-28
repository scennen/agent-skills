# Golden Brief 04: Premium Product Showcase (E-Commerce)

## 📌 Task Passport
- **Domain:** E-commerce, premium retail sales.
- **Interface Mode:** `Persuade` / `Experience`.
- **Design Archetype:** *Tactile Physical* (warm tones, materiality, physical feedback).
- **Target Audience:** Buyers of designer home goods.

---

## 🎯 Product Goal
Showcase product craftsmanship details and enable fast frictionless checkout.
Offer: "Handcrafted solid oak acoustic speaker system with wireless sync."

---

## 🏛️ Architecture and Data Requirements
1. **Strict server-side pricing:**
   - The client sends the product ID, selected finish, and quantity.
   - The server calculates subtotal, discounts, and taxes from the price catalog.
2. **Gallery and media budget:**
   - Set a fixed `aspect-ratio` on every photo to prevent layout shift (`CLS = 0`).
   - Load the hero photo with `fetchpriority="high"` and remaining photos with `loading="lazy"`.

---

## 🖥️ UI Requirements
1. **Variant selector:**
   - Provide color and size pickers with `aria-checked` and focus rings.
   - Display real inventory count. Forbid fake `"2 minutes left"` countdown timers.
2. **Responsiveness (375px):**
   - Pin a sticky buy button at the mobile bottom edge with height >= 48px.
   - Support swipeable gallery navigation without horizontal page scroll.

---

## ✅ Acceptance Criteria
- [ ] Measure CLS at exactly 0.00.
- [ ] Reject client price-tampering test payloads on the server.
- [ ] Enforce nested border radius $R_{\text{outer}} = R_{\text{inner}} + \text{Padding}$ on all cards.
