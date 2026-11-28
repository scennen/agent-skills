---
name: docs-and-mcp
version: 1.0.0
description: >-
  Builds Model Context Protocol servers and generates or parses binary office
  documents (PDF, DOCX, XLSX). Covers TypeScript or FastMCP tool schemas,
  Streamable HTTP transport, OOXML Word editing, PDF table extraction, and
  LibreOffice Excel formula recalculation. Trigger on: build an MCP server,
  expose agent tools, export PDF or Word report, generate Excel spreadsheet
  with formulas.
---

# Docs And MCP: Tool Servers and Binary Documents

This skill answers one question: **Does the document render reliably, and can an agent use the MCP tool safely?**

It prevents common failure modes in the MCP protocol and binary formats (PDF, DOCX, XLSX).

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Exporting Excel workbooks with precomputed static numbers instead of formulas.
   * **Instead:** Insert live `=SUM(...)` formulas. Recalculate them in LibreOffice and verify zero `#VALUE!` or `#NAME?` errors.
   * **Why:** Hardcoded totals break the spreadsheet model on the first input edit.

2. ❌ Using `XLOOKUP`, `FILTER`, `SORT`, or `UNIQUE` in `openpyxl` output.
   * **Instead:** Use `INDEX`/`MATCH` for lookups. Filter and sort rows during data preparation.
   * **Why:** LibreOffice and legacy parsers fail on dynamic arrays without spill metadata.

3. ❌ Delivering `.docx` or `.pdf` files without visual page inspection.
   * **Instead:** Render pages to images with `pdftoppm`. Inspect every page for awkward breaks and overlaps.
   * **Why:** Broken table widths, cramped headings, and clipped margins appear only when rendered.

4. ❌ Returning huge unpaginated MCP payloads or vague errors.
   * **Instead:** Add pagination, `outputSchema`, `service_action` naming, and actionable error messages.
   * **Why:** Oversized JSON overflows the model context window and stalls execution.

**Skill Law:** Validate every file and tool with the consumer's engine, not the writer script.

---

## 🧭 Skill Navigator

| Task | Reference |
| :--- | :--- |
| MCP server design, SDKs, transports, schemas, and security | [01-mcp-server-design.md](references/01-mcp-server-design.md) |
| PDF, DOCX (OOXML), and XLSX generation and parsing rules | [02-pdf-docx-xlsx.md](references/02-pdf-docx-xlsx.md) |

---

## ⚙️ Approach Selection by Task

| Task | Recommended Tool | Mandatory Verification |
| :--- | :--- | :--- |
| **New MCP server** | TypeScript (`@modelcontextprotocol/server` v2) or FastMCP | Validate `inputSchema` (Zod), `outputSchema`, pagination, and tests |
| **PDF parse or merge** | `pypdf` for pages, `pdfplumber` for tables | Extract data and render pages to PNG/JPG |
| **New `.docx` file** | `docx` (JS) with DXA widths | Convert with `soffice` → PDF → `pdftoppm`, drop empty ZIP dirs |
| **Redline `.docx` edit** | Unpack ZIP + edit `word/document.xml` | Validate XSD and inspect `<w:ins>`/`<w:del>` tags |
| **`.xlsx` with formulas** | `openpyxl` with live formulas | Recalculate in `soffice` and verify zero `#NAME?`/`#VALUE!` |

---

## 🤝 Related Skills

* `security-audit` — prevents prompt injection in MCP responses, checks ZIP extraction paths, and blocks secret leaks.
* `backend-craft` — enforces Zod input validation and RFC 7807 error contracts.
* `code-quality-review` — guides clean module boundaries and regression tests.
* `diagram-architecture` — exports architecture diagrams into report documents.
