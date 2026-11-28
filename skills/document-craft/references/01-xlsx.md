# Module 01: XLSX — Anatomy and Limits

XLSX is zip + XML (OOXML SpreadsheetML). The skill generator writes a minimal container: one sheet, inline strings, and formulas.

## Container Parts

`[Content_Types].xml` → `_rels/.rels` → `xl/workbook.xml` → `xl/_rels/workbook.xml.rels` → `xl/worksheets/sheet1.xml`.

Key choices: inline strings (no `sharedStrings.xml`) and dimension from actual data. Numbers go as `<v>`, text as `t="inlineStr"`, and formulas as `<f>`.

## Supported

Cyrillic (UTF-8), numbers/date-strings, formulas (`=SUM(B2:B10)`), sheet name up to 31 chars, and CSV values with commas via quotes (RFC 4180).

## Limits

No cell styles, merged cells, multiple sheets, charts, pivots, or conditional formatting. This is a deliberate minimum for human data and reconciliation. For complex reports, use headless LibreOffice, Excel, or SheetJS in an isolated package.

## Verification

Run `unzip -l file.xlsx` and open in LibreOffice/Excel. Selftest: `node scripts/build-xlsx.mjs --selftest`.
