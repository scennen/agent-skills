# 02. Layout Geometry, ERD, and Export Checks

## 📐 Element Placement Rules

1. **Straight primary flow.** Route the main path linearly left-to-right or top-to-bottom without zigzags.
2. **One-sided storage and branches.** Place databases and caches consistently above or below their owning service.
3. **Clean return lanes.** Route retry loops and callbacks along an open edge without crossing other links.
4. **Label clearance budget.** Size spacing between boxes to fit arrow labels cleanly. Move long notes into footnotes below.
5. **Tight perimeter boxes.** Pack same-zone nodes into one compact rectangle. Keep external actors strictly outside the frame.

---

## 🗄️ ERD Standards (Data Models)

* **Real tables over abstract cards.** Show actual column names, SQL data types, and key badges (`PK`, `FK`, `UQ`).
* **Explicit foreign key targets.** List the target table and column for every `FK`, such as `orders.id`.
* **Domain grouping.** Arrange tables from one domain in a compact block or vertical column without diagonals.
* **Split oversized schemas.** If a diagram exceeds 8 tables or 50 columns, split it into separate domain views.

---

## 🖼️ Pre-Delivery Verification

1. Open the diagram at README column width (`700–900px`) and desktop width (`1440px`).
2. Confirm no arrow cuts across label text or neighboring boxes.
3. For HTML or SVG diagrams, verify node text contrast (`>= 4.5:1`) in both light and dark modes.
