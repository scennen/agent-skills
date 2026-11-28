# SaaS Workspace Architecture and Information Density

This module defines screen layout rules for Operate mode. Operate interfaces support fast daily execution by experienced users.

---

## 🧭 1. Core Screen Anatomy

An operational SaaS screen consists of four zones:

1. **Global navigation (Sidebar or Topbar):**
   - Lock sidebar width between `240px` and `280px`.
   - Collapse the sidebar to icon-only or drawer mode below `1024px`.
   - Bind `Cmd+B` / `Ctrl+B` to toggle sidebar visibility.

2. **Command bar and quick search (`Cmd+K`):**
   - Place the global search trigger at the top of the workspace.
   - Open the command dialog in `0ms` when triggered.
   - Group results by section, recent records, and frequent actions.

3. **Page header:**
   - Place breadcrumbs directly above the page title.
   - Style main display headings with tight `-0.03em` letter tracking.
   - Align primary action buttons on the right edge of the header.

4. **Data surface:**
   - Maximize information density without decorative clutter.
   - Remove decorative gradients, blur blobs, and heavy shadows.
   - Separate sections with neutral borders at `10–15%` opacity.

---

## ⚡ 2. Hotkeys and Keyboard-First Navigation

Operators work inside these views for hours daily. Full keyboard support reduces fatigue and accelerates repeated tasks:

- Bind `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux) to global command search.
- Bind `Escape` to close active modals and clear selections.
- Bind `Enter` to confirm the highlighted option.
- Bind `↑` and `↓` arrows to step through table rows and lists.
- Keep all keyboard-triggered transitions at `0ms`.

### Cross-Platform Shortcut Handler

Listen to `event.code` instead of `event.key`. Non-Latin layouts (such as Russian emitting `'л'` for `'k'`) still trigger reliably:

```javascript
// Display platform-appropriate shortcut badge: ⌘K on Mac, Ctrl K on Windows/Linux
const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
const shortcutHint = isMac ? '⌘K' : 'Ctrl K';

window.addEventListener('keydown', (e) => {
  // e.code stays layout-independent across Latin and Cyrillic keyboards
  if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') {
    e.preventDefault();
    openCommandPalette();
  }
});
```

---

## 📱 3. Adaptive Density: Mouse vs Touch

Compact desktop rows work well with mouse cursors, but fail for fingers on phones and tablets. Separate density via pointer media queries:

```css
:root {
  /* Mouse workspace: compact high-density rows */
  --table-row-height: 36px;
  --table-padding-y: 6px;
  --touch-target-min: 32px;
}

@media (pointer: coarse) {
  :root {
    /* Touch screen: prevent accidental mis-taps */
    --table-row-height: 48px;
    --table-padding-y: 12px;
    --touch-target-min: 44px;
  }
}
```

---

## 📐 4. Six Workspace UI States

Every widget, chart, and table implements these six states:

| State | Implementation Rule |
| :--- | :--- |
| **1. Loading** | Render skeletons matching final table geometry. Never block with full-screen spinners. |
| **2. Empty** | Explain why no rows appear and show a primary creation CTA. |
| **3. Error** | Explain the cause in plain language and provide a `Retry` button. |
| **4. Success** | Format values with `Intl` APIs. Confirm inline edits via 2–3s toasts instead of full page swaps. |
| **5. Partial / Stale** | Keep prior data visible at `opacity: 0.75` with a header spinner during background refresh. |
| **6. No Permission (403)** | Show a lock icon, state the required role, and provide a `Request access` button. |

Never leave an unstyled blank white screen on empty data or network failure.
