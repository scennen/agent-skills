# Module 02: DOCX — Anatomy and Limits

DOCX is zip + XML (WordprocessingML). Minimal container: document + Title/Heading2 styles.

## Container Parts

`[Content_Types].xml` → `_rels/.rels` → `word/document.xml` → `word/styles.xml`.

## Supported

Document title (`--title` flag), `# ` → Title, `## ` → Heading2, `- ` → bullet item, plain paragraphs, Cyrillic (UTF-8), and A4 margins.

## Limits

No tables, images, headers/footers, track changes, styles beyond Title/Heading2, or numbered lists. This builds a structured markdown document, not a WYSIWYG layout.

## Usage Patterns

Client reports, protocols, and CI summaries (`--out report.docx` from a pipeline). For DOCX with tables, use headless LibreOffice or `docx` in an isolated package.

## Verification

Run `unzip -l` and open in LibreOffice. Selftest: `node scripts/build-docx.mjs --selftest`.
