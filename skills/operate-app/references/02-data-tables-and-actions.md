# Data Tables, Alignment, and Bulk Actions

Data tables are the primary work surface for analysts, managers, and operators. Every cell must scan effortlessly at speed.

---

## 📊 1. Column Geometry and Alignment

Follow these strict alignment rules across all tables:

1. **Text values:**
   - Align left (`text-left`).
   - Truncate long strings with ellipsis (`truncate`) and show full values on hover.

2. **Numbers, currencies, and percentages:**
   - Align right (`text-right`), including numeric column headers.
   - Always apply `font-variant-numeric: tabular-nums` or `font-mono`.
   - Proportional fonts cause horizontal jitter when live cells update.

3. **Statuses and badges:**
   - Align center (`text-center`) or left.
   - Style compact uppercase badges with positive letter tracking (`tracking-[0.05em]`).

4. **Row actions and checkboxes:**
   - Pin row action columns along the right edge.
   - Keep secondary row buttons hidden until row hover on mouse devices.
   - Under `@media (pointer: coarse)`, keep checkboxes and actions visible with 44x44px hit targets.

---

## ⚡ 2. Bulk Actions

When a user checks multiple rows:

1. Dock a floating bulk-action bar near the bottom edge of the viewport.
2. Display the exact selection count, such as `"12 items selected"`.
3. Provide common batch actions (`Export`, `Change status`, `Delete`).
4. Require explicit confirmation before executing irreversible bulk deletes.
5. Bind `Escape` to clear the active row selection immediately.

---

## 🔢 3. Mathematical Consistency

Enforce strict numeric consistency across tables and cards:

- Visible rows must sum accurately to the table total row.
- Summary KPI cards above a table must match the active filtered subset.
- Format all currency amounts using `Intl.NumberFormat` with explicit currency codes.
- Format dates using `Intl.DateTimeFormat` aligned to the user's timezone.

---

## 🚀 4. Production Table Engineering Standards

Three engineering mechanisms separate production tables from static mockups:

### 1. Pagination or DOM Virtualization
* Use page-based or cursor pagination (20, 50, or 100 rows) for datasets up to ~100 visible items.
* Enable DOM virtualization for 1,000+ rows so only ~20 visible rows mount in the DOM.

### 2. Server-Side Sorting and Filtering
* Clicking a column header cycles `asc → desc → reset` and queries the backend (`sort=field&order=desc`).
* Debounce table search inputs by `300ms` to avoid spamming requests on every keystroke.

### 3. URL Query Parameter Synchronization
* Sync every filter, search query, sort order, and page cursor into `URLSearchParams` immediately:
  ```javascript
  // URL state synchronization example
  const params = new URLSearchParams(window.location.search);
  params.set('page', '2');
  params.set('status', 'active');
  params.set('sort', 'created_at');
  window.history.replaceState({}, '', `${window.location.pathname}?${params}`);
  ```
* Reloading (`F5`) or sharing the link with a teammate must restore the identical filtered slice.
