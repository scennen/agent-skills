# Module 03: Web Services and SaaS UX

Landing pages serve reading and scrolling. Web apps, dashboards, and SaaS tools exist for **fast task execution**. Prioritize data density, input speed, clear system states, and keyboard ergonomics.

---

## Application Layout Shell

Build serious web services around three core layout regions:

```
┌─────────────────────────────────────────────────────────────┐
│ Header: Search (Cmd+K) | System Status | Alerts | Profile   │
├──────────────┬──────────────────────────────────────────────┤
│ Sidebar:     │ Main Content Area                            │
│ - Logo       │ ┌──────────────────────────────────────────┐ │
│ - Projects   │ │ Breadcrumbs / Page Title + Primary CTA   │ │
│ - Sections   │ ├──────────────────────────────────────────┤ │
│ - Settings   │ │ Filters / Table Search                   │ │
│              │ ├──────────────────────────────────────────┤ │
│              │ │ Data Table / Metric Cards                │ │
│              │ └──────────────────────────────────────────┘ │
└──────────────┴──────────────────────────────────────────────┘
```

### 1. Sidebar
* Make the sidebar collapsible on tablets and smaller viewports.
* Mark active items with both background fill and a crisp left indicator (`border-l-2 border-primary` or high-contrast badge).
* Limit each navigation group to 5–7 items. Anchor settings, billing, and docs at the bottom.

### 2. Command Palette (`Cmd+K` / `Ctrl+K`)
* Provide a global command bar to jump to customers, transactions, tasks, or actions without touching a mouse.

### 3. Breadcrumbs and Spatial Context
* Always show users where they are and how to step back one level.
* Example: `Projects / FinFlow Analytics / Integration Settings`.

---

## Data Tables

Tables are the primary workspace for analysts, operators, and engineers.

### Professional Table Rules:
1. **Typographic column alignment:**
   * Text columns (names, labels): **left-aligned**.
   * Numeric columns, currency, percentages, dates: **right-aligned** with `font-mono tabular-nums` so digits align vertically.
   * Statuses and short badges: **centered** or left-aligned.
2. **Row actions:**
   * Keep secondary actions (edit, delete, copy link) hidden until hover or focus (`opacity-0 group-hover:opacity-100 transition-opacity`).
3. **Bulk selection bar:**
   * Reveal a contextual bulk action bar whenever at least one checkbox is checked.
   * Show selection count and clear buttons: `"12 items selected: [Delete] [Export CSV] [Change Status]"`.
4. **Filtering and search:**
   * Apply filters without reloading the page. Display active filters as removable pill tags.

---

## Forms and Input Ergonomics

Poor forms exhaust operators. Well-engineered forms feel effortless.

### 1. Label Placement
* **Always place labels above inputs:** Eyes scan forms vertically down the left edge.
* **Never replace labels with placeholders:** Placeholders vanish once typing begins, leaving users unsure what a field expects.

### 2. Real-Time Validation Timing
* **Never scold mid-keystroke:** Wait until `onBlur` or submit before showing `"Invalid email"`.
* **Write actionable error messages:** Avoid `"Validation error"`. Write `"Include @ and a domain, such as ivan@company.com."`

### 3. Focus Rings and Keyboard Rules
* Give every input a visible keyboard focus ring (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none`).
* Submit single-line forms on `Enter` and dismiss dropdowns on `Escape`.

---

## Modals, Side Sheets, and Popovers

Pick the exact overlay component for each interaction:

| Component | When to Use | Behavior |
| :--- | :--- | :--- |
| **Modal Dialog** | Critical, irreversible, or isolated actions (delete project, confirm payout) | Blocks background UI and demands explicit confirmation or cancellation |
| **Side Sheet (Drawer)** | Inspecting or editing record details without losing table context | Slides in from the right while keeping the table visible |
| **Popover** | Inline quick selections (date picker, color swatch, column filter) | Anchors to its trigger button and closes on outside click |
| **Toast** | Brief async confirmations ("Changes saved", "Link copied") | Appears in the corner for 3–4 seconds, with `[Undo]` when appropriate |

### Sonner Toast Architecture Rules
1. **Never block primary controls:** Keep toasts clear of navigation and primary buttons.
2. **Consistent placement:** Use `bottom-right` on desktop and `bottom-center` on mobile.
3. **Controlled stacking:** Stack up to 3 visible toasts and expand vertically on hover.
4. **Undo for destructive actions:** Include an `[Undo]` button whenever deleting or archiving records.
5. **Promise toasts:** Display a spinner during async work, then morph in place to success or error without layout shift.

---

## Mandatory Component States (4 Core + 2 SaaS = 6 UI States)

Handle 4 base states on every screen and 2 service states in SaaS workflows:

```
1. Loading State       ──> Dimension-matched skeletons instead of bare spinners
2. Empty State         ──> Clear icon + short explanation + "Create first item" button
3. Error State         ──> Human-readable reason (RFC 7807) + "Retry" button
4. Success / Populated ──> Dense structured data view with inline actions
5. Partial / Stale     ──> Stale data at opacity: 0.75 + subtle header refresh indicator
6. No-Permission (403) ──> Missing role explanation + "Request access" action
```

### Example Empty State:
* **Bad:** Blank white box.
* **Good:**
  ```html
  <div class="text-center py-12 px-4 border border-dashed rounded-lg">
    <div class="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
      <FolderPlus class="w-6 h-6 text-muted-foreground" />
    </div>
    <h3 class="text-base font-semibold text-foreground">No projects yet</h3>
    <p class="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-6">
      Create your first project to connect a repository and run automated checks.
    </p>
    <button class="btn-primary">Create project</button>
  </div>
  ```
