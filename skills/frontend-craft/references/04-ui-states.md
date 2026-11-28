# Module 04: Tables, Toasts, Modals, and 6 UI States

> Operational tools prioritize scan speed, input density, and transparent system state over decoration.

## 📊 Professional Table Rules

1. **Align columns by data type:**
   * Align text labels and names left (`text-left`).
   * Align numbers, currency amounts, percentages, and dates **right** using `font-mono tabular-nums`.
   * Align status badges left or center.

2. **Row actions:** Reveal secondary row actions on hover in the rightmost column: `opacity-0 group-hover:opacity-100 transition-opacity`.

3. **Bulk actions:** When rows are checked, show a floating action bar: *"12 items selected: [Delete] [Export CSV] [Change status]"*.

4. **Filter without page reloads.** Display active filters as removable pills with clear buttons.

5. **Workspace shell:** Include a top bar (`Cmd+K` search, status, profile), collapsible sidebar, and workspace containing breadcrumbs, filters, and the table.

---

## 🪟 Choosing the Right Overlay Component

| Component | When to Use | Behavior |
| :--- | :--- | :--- |
| **Modal** | Irreversible or isolated actions (delete, checkout) | Locks backdrop; requires explicit Confirm or Cancel |
| **Side Sheet** | Inspect record details without losing table context | Slides in from right; keeps table visible on left |
| **Popover** | Inline option selection (date, color, column filter) | Anchored to trigger; closes on outside click |
| **Toast** | Brief event confirmation | Bottom-right on desktop; bottom-center on mobile |

### Toast Rules
1. Never cover primary action buttons or navigation controls.
2. Stack at most three visible toasts; expand the stack on hover.
3. Include an `[Undo]` action inside toasts triggered by destructive mutations.
4. Morph spinners into success or error states inside the same toast container without height jumps.

---

## ⚡ 6 Required UI States (4 Core + 2 Service)

```
1. Loading       → skeleton placeholders with subtle shimmer instead of blocking full-page spinners
2. Empty         → clear icon + explanation + "Create first item" button
3. Error         → plain-language reason + "Retry" action button
4. Success       → dense structured view with direct row actions
5. Partial/Stale → keep previous data visible at opacity: 0.75 during background refresh
6. No-Permission → explain 403 block clearly and offer a "Request access" button
```

Example Empty State markup:

```html
<div class="text-center py-12 px-4 border border-dashed rounded-lg">
  <div class="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
    <FolderPlus class="w-6 h-6 text-muted-foreground" />
  </div>
  <h3 class="text-base font-semibold">No projects yet</h3>
  <p class="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-6">
    Create your first project to connect a repository and run automated checks.
  </p>
  <button class="btn-primary">Create project</button>
</div>
```

Verification rule: demonstrate all 4 core states in the browser. Add both service states whenever auth or polling applies (module 05).
