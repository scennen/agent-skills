# 02. Working Rules for PDF, DOCX, and XLSX

## 📄 Working with PDF

1. Use `pypdf` to merge, split, and rotate PDF pages.

2. Use `pdfplumber` to extract tables and page layouts accurately before exporting to CSV or Excel.

3. Render generated PDF pages to images with `pdftoppm`. Inspect table wraps and margins before delivery.

---

## 📝 Working with Word (`.docx`)

* **Two modes:** Use `docx` (JS) to create documents from scratch. Unpack ZIP with Python `zipfile` (no symlinks) to edit existing files. Modify `word/document.xml` and repack.

* **Width and shading traps (`docx-js`):** Set table `columnWidths` and every cell `width` strictly in `WidthType.DXA`. Use `ShadingType.CLEAR` instead of `SOLID`.

* **Styles, breaks, and lists:** Configure `heading1` through `heading3` with explicit spacing and `keepNext: true`. Never insert manual `\n` breaks or `•` characters.

* **Redlining and comments:** Wrap insertions in `<w:ins>` and deletions in `<w:del>` with `<w:delText>`. Remove empty directory entries from the ZIP archive after packing.

---

## 📊 Working with Excel (`.xlsx`)

1. **Two `openpyxl` read modes:** `data_only=True` returns cached values without formulas. Default mode returns formula strings only. Never overwrite a workbook opened with `data_only=True`.

2. **Mandatory recalculation:** `openpyxl` writes formulas without cached values. Run LibreOffice (`soffice`) recalculation after generation and check every cell for formula errors.

3. **Compatible formulas:** Use `SUMIFS`, `INDEX`/`MATCH`, `IFERROR`, and `SUMPRODUCT`. Prefix `TEXTJOIN`, `CONCAT`, `IFS`, `MAXIFS`, and `MINIFS` with `_xlfn.`.

4. **Financial model font colors:** Use blue (`#0000FF`) for hardcoded inputs, black for formulas, and green (`#008000`) for cross-sheet links.

5. **Number formats:** Store percentages as decimals (`0.15` formatted as `0.0%`). Store years as text or integers without thousands commas.
