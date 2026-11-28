# Module 15: Localization and RTL (i18n & Right-to-Left)

> One interface, many languages. Architect localization from the first layout instead of bolting it on before release.

---

## 1. Language and Text Direction

```html
<html lang="ru" dir="ltr">
```

* **Set `lang` on `<html>`, never on `<body>`.** Screen readers select speech engines from the root tag.
* **Set `dir="rtl"` for Arabic, Hebrew, Persian, and Urdu.** Flip the entire page layout rather than individual boxes.
* **Mark inline language switches explicitly:** `<p>Copilot hint <em lang="en">inline</em></p>`.
* **Declare alternate translations:** Add `<link rel="alternate" hreflang="..." href="..." />` tags on public pages (Module 11).

---

## 2. Logical CSS Properties Instead of Physical Axes

Physical directional properties (`left`, `right`) break RTL layouts immediately. Use CSS logical equivalents:

| Physical (Avoid in i18n Layouts) | Logical (Use Instead) |
| :--- | :--- |
| `margin-left` / `padding-left` | `margin-inline-start` / `padding-inline-start` |
| `margin-right` / `padding-right` | `margin-inline-end` / `padding-inline-end` |
| `text-align: left` / `right` | `text-align: start` / `end` |
| `border-left` | `border-inline-start` |
| `top-left` corner radius | `border-start-start-radius` |

* **Use Tailwind logical utilities:** Replace `ml-*`/`pl-*` with `ms-*`/`ps-*`, and `left-*`/`right-*` with `start-*`/`end-*`.
* **Mirror directional icons:** Flip arrows, chevrons, and send icons using `[dir='rtl']:scale-x-[-1]`.
* **Mirror directional shadows and gradients:** Update horizontal light directions (`90deg` vs `to left`) for RTL themes.

---

## 3. Numbers, Currency, and Dates via `Intl`

Never concatenate currency symbols or format dates manually. Use native browser `Intl` APIs:

```js
const price = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 2
}).format(1429950.12);
// 1 429 950,12 ₽

const date = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'long'
}).format(new Date('2026-11-07'));
// 7. November 2026
```

Formatting rules:

* **Handle plural categories with `Intl.PluralRules`:** Slavic languages like Russian require `one`, `few`, `many`, and `other`:
  ```js
  const pr = new Intl.PluralRules('ru-RU');
  pr.select(1);    // 'one'   -> "1 invoice"
  pr.select(2);    // 'few'   -> "2 invoices"
  pr.select(5);    // 'many'  -> "5 invoices"
  pr.select(1.5);  // 'other' -> "1.5 invoices"
  ```
* **Respect regional calendars:** Japanese and Hebrew locales use distinct eras handled automatically by `Intl.DateTimeFormat`.
* **Let `Intl` pick separators:** Spaces, commas, and decimal dots vary by region. Never hardcode them.
* **Isolate embedded LTR tokens in RTL copy:** Wrap phone numbers and Latin codes in `dir="ltr"` inside RTL sentences.

---

## 4. Translation Architecture

* **Extract every visible string.** Keep UI copy in locale resources (`checkout.btn.price`) rather than hardcoded in JSX.
* **Name keys by component and meaning:** Use `errors.paymentCardDeclined`, never `error3`.
* **Lock translator formality rules:** Specify formal vs. informal register (`Вы` vs. `ты` in Russian, `vous` vs. `tu` in French) inside locale config.
* **Localize measurement units explicitly:** Convert `km/mi`, `RUB/USD/EUR`, and `DD.MM.YYYY` vs. `MM/DD/YYYY` cleanly.
* **Budget +30% text expansion:** German strings grow ~30% longer than English. Add `min-width: 0` and `hyphens: auto` so long words like `Donaudampfschifffahrtsgesellschaft` wrap cleanly.

---

## 5. RTL Verification Checklist

Toggle `dir="rtl"` on `<html>` in DevTools and inspect every screen:

- [ ] Navigation, sidebars, and breadcrumbs flow cleanly from right to left.
- [ ] Table columns mirror cleanly: text aligns right (`start`) and numbers align left (`end`).
- [ ] Directional icons (back/forward arrows, chevrons, send icons) mirror horizontally.
- [ ] Shadows, start accent borders, and slide-over drawers switch to the opposite edge.
- [ ] Carousels scroll naturally in RTL order.
- [ ] Form checkboxes and radio labels sit cleanly on the RTL start side.
- [ ] Phone numbers, IBANs, and codes keep LTR character order inside RTL sentences via `dir="ltr"`.
- [ ] Modals and toasts animate from the expected screen edge.

---

## 6. Pre-Release Localization Pass

1. **Run pseudo-localization:** Test extended accented strings (`"[ƛé×т!!! wîth ēxtênded çî...]"`) to expose fixed-width truncation bugs instantly.
2. **Check overflow boundaries:** Ensure buttons and badges expand cleanly; reserve `truncate` + tooltip strictly for edge cases (Module 08 `harden`).
3. **Test browser locale switching:** Switch browser locale settings to verify `Intl` formatting across target regions.
4. **Verify screen readers:** Confirm `<html lang>` matches document prose, and annotate mixed-language phrases with local `lang` attributes.
