---
name: document-craft
version: 1.0.0
description: >-
  Zero-dep document generation: xlsx from CSV (formulas, Unicode), docx from
  structure (headings, lists), pptx 16:9 (slides from lines), and text pdf
  (Latin-1, Cyrillic explicitly limited). Zero-dep generators in scripts/ with
  --selftest. Built for humans and verification, not design. Activates on:
  "export to excel", "make xlsx", "build docx report", "slides from data",
  "pdf for print".
---

# Document Craft: Zero-Dep Documents From Data

This skill answers one question: **how do we hand a human a file they can double-click from the repo without heavy tooling?** Every generator uses Node with zero npm dependencies and deterministic output (fixed dates in zip).

**The Law of the Skill:** data first, form second; a generator never promises what it cannot verify itself.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ Pulling LibreOffice or Python libraries into git dependencies "just in case".
   * **Instead:** use zero-dep generators; for complex cases, use an explicit external tool (Module 04, "Cyrillic").
2. ❌ Silently turning Cyrillic in PDF into garbled characters.
   * **Instead:** replace with `?` and print a warning with the count (Latin-1); for Cyrillic, use DOCX → LibreOffice.
3. ❌ Producing a file that "roughly looks right".
   * **Instead:** run `--selftest` (PK/parts/magic bytes) and XML structural checks in CI.
4. ❌ A generator that invents fake numbers for examples.
   * **Instead:** pass data via arguments or stdin; mark all example data as fictional.

---

## 🧭 Protocol (4 Steps)

1. **Format:** XLSX for tables/reconciliation · DOCX for human text · PPTX for slides · PDF for print and final lock.
2. **Data:** CSV for XLSX (RFC 4180 quotes); lines for DOCX/PDF; `"Title|bullets"` for PPTX.
3. **Generate:** `node skills/document-craft/scripts/build-<fmt>.mjs --out <file> ...` via stdin or flags.
4. **Verify:** run `--selftest`; visually open in LibreOffice; in CI, verify XML parts.

## 📊 Format Matrix

| Format | Unicode / Cyrillic | Tables | Complex Design | Generator |
| :--- | :--- | :--- | :--- | :--- |
| XLSX | ✔ UTF-8 | ✔ native | no (styles) | `build-xlsx.mjs` |
| DOCX | ✔ UTF-8 | no | no (1 heading style) | `build-docx.mjs` |
| PPTX | ✔ UTF-8 | no | no (2 textboxes/slide) | `build-pptx.mjs` |
| PDF | ✖ Latin-1 + `?` | no | no (Helvetica 12) | `build-pdf.mjs` |

## 🤝 Related Skills

`product-analyst` — specs/metrics to document; `release-conductor` — release notes and reports; `asset-pipeline` — if images are needed (not here); `verify-browser`/LibreOffice — Cyrillic in PDF.

## References

* [references/01-xlsx.md](references/01-xlsx.md) — container parts, inline strings, formulas, limits.
* [references/02-docx.md](references/02-docx.md) — WordprocessingML minimum and supported features.
* [references/03-pptx.md](references/03-pptx.md) — 12 parts, 16:9, input format.
* [references/04-pdf.md](references/04-pdf.md) — hand-built PDF 1.4; explicit Cyrillic limitation.
* `templates/report-structure.md` — report skeleton ("summary → metrics → recommendations").
* `examples/generate-quarterly.mjs` — single data source → 4 formats.
* `scripts/lib/zip.mjs` — zero-dep zip (deflate) with `assertZip`.
