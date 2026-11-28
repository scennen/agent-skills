# Module 04: PDF — Anatomy and Limits

PDF 1.4, hand-built objects, and `xref` with byte offsets. Zero external libraries: suited for text reports and checklists.

## EXPLICIT LIMITATION: Cyrillic

Built-in Helvetica uses WinAnsi (Latin-1) encoding. **Cyrillic characters are replaced with `?`** with a stderr warning (replaced count is printed on each run).

Options for Cyrillic PDFs:
1. Generate DOCX with this skill → `libreoffice --headless --convert-to pdf` (full Cyrillic support).
2. TTF embedding (CIDFontType2 + ToUnicode) — high complexity; outside zero-dep scope.
3. External renderer (Chromium `page.pdf()` in `verify-browser`, WeasyPrint, or pandoc).

## Supported

Text, A4, Helvetica 12pt, pagination at ~46 lines, no monospace wrapping (long lines clip at page edge).

## Structure

Objects: 1 Catalog → 2 Pages → (3..2N+2) pairs (Page, Contents) → last Font. `xref` with exact offsets, `startxref`, `%%EOF`. Check: `%PDF-1.4` magic bytes and offset validation.

## Verification

Run `file report.pdf` and open in Chromium or Evince. Selftest: `node scripts/build-pdf.mjs --selftest`.
