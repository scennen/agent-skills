# Module 05: Cloudflare Code Mode and the Code-Execution Pattern

MCP gives models tools one JSON call at a time. **Code Mode** (Cloudflare, September 2025) changes access: server schemas convert into a **TypeScript API**. The model sees **one "execute code" tool** and writes a script. Code runs in **Workers V8 isolates** in milliseconds using **bindings**. The supervisor holds keys, not the model's code.

This pattern is not specific to MCP. Anthropic's "code execution with MCP" makes the same bet: models write code better than long JSON call chains.

## Two Options

**A. Client-side (Agents SDK, `@cloudflare/codemode`).** The server stays a standard MCP server. A wrapper generates TypeScript types from `inputSchema` and exposes a single `execute` tool. Use this when you control the agent and the server already exists.

**B. Server-side (two tools on the server).** The MCP server exposes only `search()` and `execute()` over an OpenAPI spec. For example, the Cloudflare API takes ~1,000 tokens instead of ~1M for one tool per endpoint. Use this when the server fronts a large API.

For **small servers (up to ~10 tools)**, Code Mode loses: its tool definition is 4–17% heavier than native descriptions. The big win appears on large API surfaces and long call chains.

## Sandbox and Security

- Model code runs in a Workers isolate (Worker Loader API).
- No internet access from the sandbox; exit only through explicitly granted bindings (MCP clients, KV, DB).
- Secrets live in the supervisor and are injected on call; model code never sees or leaks them.
- Enforce limits: CPU time, wall time, and isolate memory. Return output via `console.log`.
- Filter agent access to tools as strictly as in native MCP (see `03-security.md`). Code Mode strengthens the threat model; it does not replace it.

## Adoption Checklist

1. The server is ready and covered by `--selftest` (handshake + list + call).
2. Tool descriptions read like SDK doc comments because the model writes code from them.
3. `inputSchema` is valid (types, `required`, `maxLength`, `enum`) so TS types generate cleanly.
4. Sandbox selected (Worker Loader / `@cloudflare/codemode` or Anthropic code-execution) with limits set.
5. Bindings replace keys in code; audit what is granted and what is blocked.
6. Measure tool definition tokens before and after; keep native MCP if there is no gain.

## Anti-Patterns

- "Code Mode instead of MCP" — no, the server stays the same; only the invocation changes.
- Editing generated TS types by hand — edit the schema and regenerate instead.
- Unbounded `execute` without timeouts or output caps — isolation does not replace limits.
- Secrets inside `execute` arguments — use bindings only.
- Applying to a 3-tool server — measure the gain before adding complexity.

## When Cloudflare, When Not

Cloudflare requires Workers/`workerd` and Worker Loader in production. If your agent runs elsewhere, use the Anthropic code-execution pattern with the same skeleton: generate types → single code tool → sandbox. Verify locally with `--selftest` and a sandbox smoke run.
