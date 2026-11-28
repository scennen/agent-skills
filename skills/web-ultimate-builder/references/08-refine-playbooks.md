# Module 08: Refinement Playbooks

> Targeted protocols for rapidly upgrading any existing interface.

Once a baseline layout works, apply these specialized playbooks to refine specific quality dimensions:

---

## 1. Playbook `bolder` (Increase Impact and Contrast)

* **When to use:** Design looks safe, flat, timid, or generic.
* **Actions:**
  1. **Scale up typography:** Increase primary heading size by 20–30% (`text-5xl` -> `text-6xl` or `text-7xl`) and tighten tracking (`-0.03em`).
  2. **Deepen contrast:** Push canvas backgrounds darker (`#0A0A0A` instead of washed slate) and sharpen one bold accent color.
  3. **Introduce asymmetry:** Break predictable centered grids. Align headlines left and let the interactive widget break out of the narrow column.
  4. **Use crisp hairlines:** Replace blurry drop shadows with sharp `1px` Swiss grid borders.

---

## 2. Playbook `quieter` (Reduce Visual Noise)

* **When to use:** UI feels loud, crowded, noisy, or exhausting, especially in analytics views and dashboards.
* **Actions:**
  1. **Remove redundant borders:** If cards already separate via surface tone or spacing, delete `border` rules and let whitespace group items.
  2. **Calm backgrounds:** Replace loud gradients with flat monochrome surfaces and subtle edge highlights.
  3. **Enforce 60-30-10 color limits:** Turn utility icons muted gray (`text-muted-foreground`) and reserve bright hues for critical status pills.
  4. **Quiet background motion:** Remove ambient pulsing and idle loops. Trigger motion only in response to direct user actions.

---

## 3. Playbook `distill` (Strip Down to Core Value)

* **When to use:** Page carries bloated filler paragraphs, repetitive sections, or redundant badges.
* **Actions:**
  1. **Cut copy in half:** Delete throat-clearing intros. Keep only the action verb and the measurable outcome.
  2. **Consolidate sections:** Merge separate "Benefits" and "Features" bands into one focused Bento Grid.
  3. **Delete decorative icons:** If an icon does not speed up scanning, remove it.

---

## 4. Playbook `harden` (Worst-Case Stress Test)

* **When to use:** Before shipping to production, test resilience against broken layouts and edge cases.
* **Actions:**
  1. **Extreme text lengths:** Inject `"Konstantinopolsky-Alexandrovsky Vladislav Alexandrovich"` and `very-long-corporate-email-address-for-testing@subdomain.enterprise.company.com`. Verify clean `truncate` clipping plus hover tooltips.
  2. **Extreme numbers:** Test `0.00 RUB` and `$1,429,950,120.95` inside tables and cards without breaking alignment.
  3. **Missing avatars:** Verify broken avatar photos fall back cleanly to styled initials badges.
  4. **Offline failure states:** Disconnect the network and verify inline error banners with a working Retry action.

---

## 5. Playbook `delight` (Add Tactile Craft)

* **When to use:** Core functionality works reliably and needs tactile polish.
* **Actions:**
  1. **Tactile press:** Add `active:scale-[0.97]` micro-compression across all buttons.
  2. **Subtle haptic or audio cues:** Trigger crisp feedback on key mobile web toggles or order confirmations.
  3. **Animated counters:** Animate numeric transitions smoothly when toggling billing periods or dashboard filters.
  4. **Memorable success:** Replace dull success alerts with a crisp checkmark micro-animation.

---

## 6. Playbook `onboard` (First-Run Activation)

* **When to use:** New users land on an empty workspace unsure what to do next.
* **Actions:**
  1. **Actionable empty state:** Replace blank screens with clear guidance and a prominent `"Create first project"` button.
  2. **Setup checklist:** Display a 3-step progress bar (`"1. Connect source • 2. Name project • 3. Invite teammate"`).
  3. **One-click sample data:** Let new users load realistic demo records immediately to explore features fast.

---

## 7. Playbook `colorize` (Strategic Accent Color)

* **When to use:** UI feels overly monochrome, sterile, or flat.
* **Actions:**
  1. **Preserve 60-30-10:** Never color every surface equally.
  2. **Semantic status colors:** Reserve emerald (`#10B981`) for success, amber (`#F59E0B`) for warnings, and red (`#EF4444`) for errors.
  3. **Subtle active borders:** Highlight selected cards with a thin left accent bar (`border-l-2 border-primary`).

---

## 8. Playbook `clarify` (ASD-STE100 Copy Cleanup)

* **When to use:** Interface uses cryptic error codes, passive voice, or bloated instructions.
* **Actions:**
  1. **Replace raw system codes:** Rewrite `"Error 422: Unprocessable Entity"` as `"Check the address format and try again."`
  2. **Use Verb + Object buttons:** Replace `"OK"` and `"Submit"` with `"Save draft"` and `"Pay invoice"`.
  3. **Shorten sentences:** Split dense explanations into crisp active sentences under 20 words.

---

## 9. Playbook `optimize` (Eliminate Lag and Frame Drops)

* **When to use:** Page stutters during scroll, drops frames, or loads sluggishly.
* **Actions:**
  1. **Audit CSS transitions:** Delete every `transition: all` rule. Animate only `transform` and `opacity`.
  2. **Lock media dimensions (`CLS = 0`):** Add explicit `aspect-ratio` or `width`/`height` attributes to all images and embeds.
  3. **Paginate or virtualize large tables:** Enable pagination or row virtualization whenever tables exceed 50 rows.
