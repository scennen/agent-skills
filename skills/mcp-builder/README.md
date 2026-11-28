# MCP Builder: Tool Servers for Agents

> This skill guides MCP (Model Context Protocol) server creation. It covers stdio and streamable-HTTP transports, tools/resources/prompts primitives, JSON Schema contracts, security (validation, path/host allowlists, env secrets), packaging (`bin`, `.mcp.json`), and selftests.

## Skill Focus

A typical failure: a "tool" that gives the model full shell or unrestricted network access creates a new security hole. This skill teaches how to build narrow, verifiable, and bounded tools.

## When to Activate

1. You need a custom MCP server to expose data, APIs, or repository tools to an agent.
2. You want to design "give the agent tool X" before writing code.
3. You are reviewing an existing MCP server for security and contracts.
4. You are packaging and publishing a finished MCP server.

## What Is Inside

* `examples/minimal-server.mjs` — working zero-dep stdio MCP server (`echo`, `word_count`) with `--selftest` (handshake + list + call against a live child process).
* `references/01-protocol.md` — JSON-RPC, newline framing, `initialize`, and capabilities.
* `references/02-tool-design.md` — `verb_noun` naming, "when to call" descriptions, `inputSchema`, and structured errors.
* `references/03-security.md` — prompt injection via content, path traversal/SSRF, env secrets, and output limits.
* `references/04-packaging.md` — `package.json` `bin`, `.mcp.json`, versioning, and CI runs.
* `references/05-code-mode.md` — Cloudflare Code Mode and code-execution pattern (schema types, isolates, bindings, limits, and when it pays off).
* `templates/tool.json` — reference tool definition.

## Role in the Development Cycle

This skill sits as the tool layer between the backend (`backend-craft`) and the agent. `release-conductor` handles publishing, and `security-audit` provides the pre-release checklist.

## Boundaries

This skill does not invent the protocol (the MCP spec lives outside), publish servers to registries, or replace production security reviews.
