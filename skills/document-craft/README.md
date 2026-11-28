# Document Craft: Zero-Dep Documents From Data

> Generates working files (`.xlsx`, `.docx`, `.pptx`, `.pdf`) directly from repo data: zero-dep Node scripts, deterministic zip, and `--selftest` on every generator. Built for people and verification, not for magazine-grade design.

## Skill Focus

An agent often needs to hand a human an artifact that opens with a double click. Examples include a reconciliation spreadsheet, client report, slides, or printable PDF. Installing LibreOffice in every repo is unnecessary, yet half-baked files fail to open. This skill delivers an honest, verified minimum.

## When to Activate

1. Exporting metrics or registries to Excel (`xlsx`) with tables and formulas.
2. Generating a text report or protocol for humans (`docx`).
3. Building slides from two columns of data (`pptx`).
4. Creating a final printable or email-ready file (`pdf`, Latin-1; for Cyrillic use DOCX → LibreOffice).

## What Is Inside

* `scripts/lib/zip.mjs` — zero-dep zip writer (deflate, UTF-8) + `assertZip`.
* `scripts/build-xlsx.mjs` — CSV → `.xlsx` (inline strings, formulas, Unicode).
* `scripts/build-docx.mjs` — lines → `.docx` (Title, Heading2, lists, Unicode).
* `scripts/build-pdf.mjs` — text → `.pdf` (A4, Helvetica, Latin-1; Cyrillic → `?` with warning).
* `scripts/build-pptx.mjs` — `"Title|bullets"` lines → `.pptx` 16:9 (Unicode).
* `references/` — anatomy and limits of each format.
* `examples/generate-quarterly.mjs` — one data source → all 4 formats.
* `templates/report-structure.md` — report skeleton.

All generators support `--selftest` (magic bytes + parts), stdin/flags, and `--out`.

## Role in the Development Cycle

The last mile from data to human: turns `product-analyst` specs/metrics and `release-conductor` release reports into readable artifacts.

## Boundaries

Does not do design, XLSX cell styles, DOCX tables, images/charts, or PDF font embedding. Cyrillic in PDF is not supported (Latin-1 only; see `references/04-pdf.md`). For complex documents, use headless LibreOffice or external libraries in an isolated package.
