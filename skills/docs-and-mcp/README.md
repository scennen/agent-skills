# Docs And MCP

This skill guides Model Context Protocol (MCP) server design and reliable processing of PDF, DOCX, and XLSX documents. It adapts proven patterns from `anthropics/skills` and `ECC` guides.

## Overview

Agents often fail when generating binary office documents or designing tool interfaces. This skill enforces consumer-side verification through LibreOffice formula recalculation, visual PDF page rendering, and strict MCP input/output contracts.

## Modules

* [`SKILL.md`](SKILL.md) — stack selection, anti-manifesto rules, and mandatory verification gates.
* [`references/01-mcp-server-design.md`](references/01-mcp-server-design.md) — MCP tool design, `stdio` and Streamable HTTP transports, Zod/Pydantic schemas, and server security.
* [`references/02-pdf-docx-xlsx.md`](references/02-pdf-docx-xlsx.md) — critical rules for PDF (`pdfplumber`), Word (DXA widths and OOXML redlining), and Excel formula recalculation.
