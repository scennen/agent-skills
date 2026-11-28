# Module 02: Forms and Input Engineering

> Forms are where users complete real work. They drive the highest abandonment rates and carry the steepest UX error cost.

---

## 🧱 1. Field Anatomy

Every form field includes five connected elements:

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
  <p id="invoice-number-hint">Use your accounting reference format, for example INV-2026-0143.</p>
  <p id="invoice-number-error" class="error" hidden>Enter a number matching INV-2026-0143.</p>
</div>
```

* **Place labels above fields.** Never replace `<label>` with placeholders because placeholders vanish on input.
* **Show realistic examples in placeholders.** Never repeat the label text inside the placeholder.
* **Connect hints and errors with `aria-describedby`.** Screen readers announce field context and errors together.
* **Keep mobile font sizes at 16px minimum.** Smaller fonts force iOS Safari to zoom the viewport unexpectedly.

---

## ⌨️ 2. Keyboard and Input Modes

* **Set `inputmode` for touch keyboards:** Use `numeric` for codes, `decimal` for amounts, `email` for addresses, and `tel` for phone numbers.
* **Set `autocomplete` attributes:** Use standard tokens (`name`, `email`, `address-line1`, `postal-code`, `cc-number`) to satisfy WCAG 1.3.5.
* **Disable auto-correction on technical fields:** Set `autocapitalize="off"` and `spellcheck="false"` on codes, tokens, and email inputs.
* **Bind standard keys:** Submit single-line forms on `Enter` and close popovers on `Escape`.
* **Match Tab order to visual layout.** Inspect the unstyled DOM to verify natural keyboard flow.

---

## 📏 3. Timing of Validation

Follow these validation rules across every interaction state:

| State | Behavior |
| :--- | :--- |
| Field focus | Hide errors and show helper hints only. |
| Typing | Validate silently. Show errors only after the first `blur` or submit attempt. |
| First `blur` | If empty or invalid, display a polite inline error message. |
| Form submit | Highlight all invalid fields together and move focus to the first error. |

* **Never punish early keystrokes.** Showing "Invalid email" on the second typed character causes form abandonment.
* **Follow the three-part error formula:** State *what failed*, *why it failed*, and *how to fix it*.
  - ❌ `Error 422`
  - ✅ `Phone number is missing one digit. Check the area code, for example +1 (415) 555-0192.`
* **Confirm valid fields too.** Display a subtle checkmark after `blur` when validation passes.

---

## 🧰 4. Server Verification and Autofill

* **Treat client validation as UX convenience only.** Re-validate every payload on the server with Zod or equivalent schemas. See `web-ultimate-builder` module `09-security-and-prelaunch.md`.
* **Override Chrome autofill backgrounds in dark themes:**
  ```css
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus {
    -webkit-text-fill-color: var(--foreground);
    -webkit-box-shadow: 0 0 0 1000px var(--card) inset;
    -webkit-transition: background-color 9999s ease-out 0s;
  }
  ```
* **Accept pasted spaces and separators.** Normalize pasted phone numbers or card values on `blur` instead of rejecting valid pastes.

---

## 📊 5. Atomic Controls

* **Match control to intent:** Use checkboxes for independent selections, radios for single choices, and switches for instant toggles.
* **Bind labels strictly:** Match `label[for]` to `input[id]` so clicking the label focuses the control.
* **Preserve raw digits under input masks.** Display formatted masks visually while storing clean numeric values in state.
* **Lock submit buttons only during submission.** Replace button text with a spinner and `"Submitting..."` instead of leaving a dead disabled button.
* **Show recoverable server banners above submit buttons:** Explain that user input remains intact and include a `[Retry]` action.

---

## 🪜 6. Multi-Step Forms

Split long workflows into manageable stages:

1. **Aim for three steps.** Put one logical task on each screen.
2. **Display labeled step progress.** Show clear stages (`1. Company → 2. Billing → 3. Review`).
3. **Preserve drafts across navigation.** Keep field values in form state so users can step back without losing data.
4. **Label primary buttons with verb + object.** Avoid bare `[Next]` labels. When using more than three steps, name the upcoming step on the button.

---

## ♿ 7. Form Accessibility Checklist

- [ ] Every input has an explicit `<label>`.
- [ ] Required fields declare `required` or visible text instead of relying only on a colored asterisk.
- [ ] Field errors connect via `aria-describedby`. Form-level errors announce via `aria-live="polite"` or `role="alert"`.
- [ ] Radio and checkbox groups wrap inside `<fieldset>` and `<legend>`.
- [ ] Mobile inputs use at least 16px font size.
- [ ] Full `Tab` traversal reaches every interactive control with a visible focus ring.
