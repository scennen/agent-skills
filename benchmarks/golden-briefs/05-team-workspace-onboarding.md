# Golden Brief 05: Multi-Step Team Onboarding (Team SaaS)

## 📌 Task Passport
- **Domain:** Enterprise software, team workspaces.
- **Interface Mode:** `Operate`.
- **Design Archetype:** *Modern Editorial* (clear hierarchy, intentional spacing).
- **Target Audience:** Team leads and project managers on first login.

---

## 🎯 Product Goal
Guide a new team lead through workspace setup and teammate invites in 3 minutes.
Offer: "Create a shared team workspace in 3 simple steps."

---

## 🏛️ Architecture and Data Requirements
1. **Form validation:**
   - Validate email lists with a Zod schema on both client and server.
   - Deduplicate invites and check for existing user accounts.
2. **Progress persistence:**
   - Auto-save the onboarding draft to LocalStorage if the user leaves mid-flow.

---

## 🖥️ UI Requirements
1. **Wizard steps:**
   - Step 1: Enter company name and workspace slug.
   - Step 2: Invite teammates using a dynamic field list.
   - Step 3: Pick a default project template.
2. **Keyboard navigation:**
   - Submit the form and advance on `Enter`.
   - Close helper tooltips on `Escape`.
   - Keep font size at least 16px on all input fields.

---

## ✅ Acceptance Criteria
- [ ] Return 0 errors from `budget-check.mjs`.
- [ ] Match the step progress indicator accurately to the current step.
- [ ] Trigger `active:scale-[0.97]` tactile feedback on the Next button.
