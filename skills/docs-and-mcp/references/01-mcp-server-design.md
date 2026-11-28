# 01. MCP Server Design (Model Context Protocol)

## 🏗️ Stack and Transport Selection

1. **TypeScript SDK:** Use stable `@modelcontextprotocol/server` (v2) for new servers. Never mix v1 and v2 imports in one project.

2. **Python SDK:** Use the official Python SDK (FastMCP) with `Pydantic` models and strict field constraints.

3. **Transports:** Use `stdio` for local CLI utilities. Use stateless Streamable HTTP over JSON for remote services.

---

## 🔧 Tool Design

* **Balance API coverage and workflows:** Expose core CRUD tools plus combined workflow tools for frequent multi-step tasks.

* **Consistent naming:** Prefix each tool with the service name and action verb (`github_create_issue`, `github_list_repos`).

* **Input and output contracts:** Document every parameter in `Zod` or `Pydantic` with examples. Define `outputSchema` and return `structuredContent`.

* **Context efficiency:** Support filters, `limit`/`cursor` pagination, and a safe default response size limit.

* **Actionable errors:** State the failure cause in the error text. Suggest the next valid tool call.

---

## 🔒 MCP Server Security

1. Never trust external API responses. Validate them against a schema and sanitize against prompt injection before returning them.

2. Never accept secrets as tool call arguments. Never write credentials into server logs.

3. Canonicalize local file paths before reading or writing. Reject any path traversal attempt outside the root directory.

4. Pin exact dependency versions in `package-lock.json` or `uv.lock` before publishing.
