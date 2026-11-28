---
name: mcp-builder
version: 1.1.0
description: >-
  Building MCP (Model Context Protocol) servers: stdio and streamable-HTTP
  transports, tools/resources/prompts primitives, JSON-RPC handshake, JSON Schema
  input validation, security (input validation, env secrets, path allowlists),
  and a zero-dep server example with --selftest (examples/minimal-server.mjs).
  Activates for tasks: "write an MCP server", "add a tool for an agent",
  "JSON-RPC stdio", "MCP tools".
---

# MCP Builder: Tool Servers for Agents

This skill answers one question: **how do you give an agent tools without breaking the host?** MCP (Model Context Protocol) is the standard for connecting tools to agents. A bad server leaks data and invites injections; a good server is predictable and bounded.

**Law of the skill:** A tool describes what it does and refuses what it did not describe. Input validation always runs on the server.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "Full shell access as a tool".
   * **Instead:** Build narrow tools with typed inputs and command, path, and host allowlists.
2. ❌ Secrets in code or responses.
   * **Instead:** Pass secrets only via env vars. Never return them in responses or print tokens in logs.
3. ❌ Trusting input "because the model generated it".
   * **Instead:** Validate with JSON Schema plus range and format checks before acting. Block path traversal.
4. ❌ A tool without a "when to call" description.
   * **Instead:** Write `description` as "what it does + when to use + what it does NOT do". The model decides from it.
5. ❌ Unpredictable errors (leaking stack traces).
   * **Instead:** Return structured errors `{code, message, hint}` and write details to server `stderr`.

---

## 🧭 Protocol (5 Steps)

1. **Contract:** Define what the server can do (tools), what it serves (resources), and who consumes it.
2. **Skeleton:** Use `examples/minimal-server.mjs` as a reference. Pick `stdio` (local) or `streamable-HTTP` (remote).
3. **Schema:** For each tool, define `name` (`verb_noun`), `description`, `inputSchema` (JSON Schema), and error shapes.
4. **Security:** Apply Module 03 — path/host allowlists, env secrets, timeouts, and output size limits.
5. **Verification:** Run `--selftest` (handshake + `tools/list` + `tools/call`), JSON-RPC fixtures, and CI. Package with `package.json bin` and `.mcp.json` (Module 04).

## 🧰 Transports and Primitives

| Transport | When | Notes |
| :--- | :--- | :--- |
| `stdio` | Local agent tool | Newline-delimited JSON-RPC; log only to `stderr` |
| `streamable-HTTP` | Remote or multi-client server | Per-request token; rate limits; CORS for host if needed |

Primitives: **tools** (actions), **resources** (read-only data by URI), **prompts** (user prompt templates).

## 🤝 Related Skills

`backend-craft` — server discipline (idempotency, contracts); `security-audit` — pre-publish checklist; `release-conductor` — releases and versioning; `intent-pipeline` — tooling as part of a product.

## References

* [references/01-protocol.md](references/01-protocol.md) — handshake, capability negotiation, newline-JSON-RPC over stdio.
* [references/02-tool-design.md](references/02-tool-design.md) — tool design: naming, description, inputSchema, errors.
* [references/03-security.md](references/03-security.md) — MCP threats and countermeasures (injections, path traversal, secrets).
* [references/04-packaging.md](references/04-packaging.md) — `.mcp.json`, `bin`, protocol versions, debugging.
* [references/05-code-mode.md](references/05-code-mode.md) — Cloudflare Code Mode and code-execution pattern: TS types from schema, Workers isolates, bindings, limits, and trade-offs.
* `templates/tool.json` — reference tool definition.
* `examples/minimal-server.mjs` — zero-dep stdio MCP server (`echo`, `word_count`) with `--selftest`.
