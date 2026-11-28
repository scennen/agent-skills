# Module 12: Forms and Input Engineering

> Goes deeper than Module 03. Forms are where users do real work, where drop-offs spike, and where UX errors hurt most.

---

## 1. Field Anatomy

Build every form control with complete semantic structure:

```html
<div class="field">
  <label for="invoice-number">Invoice number</label>
  <input
    id="invoice-number"
    name="invoice_number"
    type="text"
    inputmode="numeric"
    autocomplete="off"
    placeholder="INV-2026-0143"
    aria-describedby="invoice-number-hint invoice-number-error"
    required
  />
  <p id="invoice-number-hint">Format from your accounting ledger, e.g. INV-2026-0143.</p>
  <p id="invoice-number-error" class="error" hidden>Enter an ID matching INV-2026-0143.</p>
</div>
```

* **Always keep labels on top.** Placeholders never replace `<label>` because placeholders disappear once typing starts.
* **Use placeholders for format examples**, never to repeat the field label.
* **Link hints and errors with `aria-describedby`.** Screen readers announce them together automatically.
* **Enforce 16px minimum input font size** on mobile to prevent automatic Safari zoom.

---

## 2. Keyboard and Input Modes

* **Set `inputmode` for touch keyboards:** `numeric` for PINs, `decimal` for amounts, `email` for `@`, `tel` for phone pads.
* **Add `autocomplete` tokens (WCAG 1.3.5):** `name`, `email`, `address-line1`, `postal-code`, `cc-number`.
* **Disable smart text edits on codes:** Set `autocapitalize="off"` and `spellcheck="false"` on IDs, tokens, and email fields.
* **Support keyboard shortcuts:** Pressing `Enter` submits single-line forms; `Escape` closes open menus.
* **Verify `Tab` order matches visual flow:** Disable CSS temporarily to confirm logical DOM order.

---

## 3. Real-Time Validation Timing

Follow the exact moment rules for validation feedback:

| Event | UI Behavior |
| :--- | :--- |
| Field focus | Show no error. Display format hint only. |
| Active typing | Validate silently. Reveal errors **only after** first `blur` or submit attempt. |
| `blur` | If empty or invalid, display a polite inline error. |
| Form submit | Highlight all invalid fields at once and move focus to the first error. |

* **Never yell on the first keystroke.** Showing `"Invalid email"` after two typed characters drives form abandonment.
* **Write three-part error messages:** *what failed* + *why* + *how to fix*.
  - **Bad:** `Error 422`
  - **Good:** `Phone number is missing one digit. Check the area code, such as +1 (555).`
* **Confirm valid input subtly:** Show a quiet checkmark after `blur` once validation passes.

---

## 4. Server Verification and Autofill

* **Client validation is UX convenience only.** Re-validate every payload on the server using strict schemas (see `09-security-and-prelaunch.md`).
* **Fix dark-mode browser autofill tint:** Override Chrome's forced yellow or blue fill:
  ```css
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus {
    -webkit-text-fill-color: var(--foreground);
    -webkit-box-shadow: 0 0 0 1000px var(--card) inset;
    -webkit-transition: background-color 9999s ease-out 0s;
  }
  ```
* **Accept messy pasted text:** Allow spaces or dashes in pasted phone numbers and cards, then normalize on blur.

---

## 5. Atomic Form Controls

* **Checkbox vs. Radio vs. Switch:** Use checkboxes for multi-select, radios for single choice, and switches for instant state toggles.
* **Bind labels strictly:** Match `label[for]` to `input[id]` so clicking the label focuses the control.
* **Mask without corrupting values:** Format display values (`+1 (555) 123-4567`) while storing clean normalized values.
* **Show active submission state:** Disable the submit button only while sending, showing a spinner and `"Saving..."`.
* **Handle server failures cleanly:** Show a banner above the submit button (`"Server failed to save changes. Your input is preserved."`) plus a `[Retry]` button.

---

## 6. Multi-Step Forms

Splitting long workflows reduces user overwhelm:

1. **Aim for 3 clean steps:** Dedicate each view to one clear logical topic.
2. **Show labeled progress:** Display clear step titles (`"1. Company -> 2. Bank -> 3. Confirm"`).
3. **Preserve draft inputs:** Retain entered values in state when users step backward.
4. **Label navigation buttons clearly:** Write Verb + Object (`"Continue to Bank Details"`, never `"Next"`).

---

## 7. Form Accessibility Checklist

- [ ] Every field pairs with a real `<label>` element.
- [ ] Required fields declare `required` or explicit text, never color asterisks alone.
- [ ] Field errors bind via `aria-describedby`; form-level errors use `aria-live="polite"` or `role="alert"`.
- [ ] Radio and checkbox groups wrap inside `<fieldset>` and `<legend>`.
- [ ] Input fonts measure at least 16px on mobile screens.
- [ ] Full `Tab` navigation reaches every control with clear visible focus rings.
