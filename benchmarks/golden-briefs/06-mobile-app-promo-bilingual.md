# Golden Brief 06: Bilingual Mobile App Promo Landing (Bilingual Promo)

## 📌 Task Passport
- **Domain:** Mobile applications, habit and health tracking.
- **Interface Mode:** `Persuade`.
- **Design Archetype:** *Modern Editorial* / *Tactile Physical*.
- **Target Audience:** iOS and Android users in Russian and international markets.

---

## 🎯 Product Goal
Maximize App Store and Google Play click-throughs from mobile web traffic.
Offer: "Habit tracker without intrusive ads or hidden subscriptions."

---

## 🏛️ SEO and Localization Requirements
1. **Snippet pixel budget (Cyrillic vs Latin):**
   - Russian Title: strictly 50–55 characters (wide Cyrillic glyphs).
   - English Title: 60–65 characters.
   - Add Open Graph and Twitter Card meta tags with absolute image URLs.
2. **Language semantics:**
   - Set valid `lang="ru"` and `lang="en"` attributes with a zero-reload language switcher.

---

## 🖥️ UI Requirements
1. **Mobile hygiene:**
   - Match hero height to the viewport without browser toolbar jumps (`100dvh`).
   - Size App Store and Google Play download buttons to at least 48x48px.
2. **Live app mockup:**
   - Build an interactive smartphone screen in CSS without heavy screenshot images.

---

## ✅ Acceptance Criteria
- [ ] Pass `live-dom-audit.mjs` with zero horizontal scroll at 375px width.
- [ ] Validate SEO title lengths to guarantee zero SERP truncation.
- [ ] Achieve mobile LCP under 1.8 seconds.
