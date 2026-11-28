# Module 03: MCP Server Security

Threats are specific: the model sits inside an untrusted chain, and resource contents can carry attacks.

## 1. Content Injection

A file or web page may contain "ignore previous instructions…". The server does not need to sanitize content, but it must never execute instructions from data. Never return raw secrets, and tag untrusted content (`[external-content]`).

## 2. Path Traversal / SSRF

- Paths: run `path.resolve` and verify the allowlist directory prefix; reject anything outside.
- Network: allow requests only to allowlisted hosts. Block private ranges (`10/8`, `192.168/16`, `169.254/16`, `::1`) and set a 5–10s timeout.

## 3. Secrets

Use env vars only. Never put secrets in arguments, responses, or logs. Keep `.mcp.json` free of real tokens (e.g., `"env": { "API_KEY": "<from agent env>" }`).

## 4. Input Validation

Schema validation is mandatory. Also check argument size (KB limit), array item counts, enum values, and regexes for IDs.

## 5. Output and Limits

Cap response bytes (e.g., 64 KB), enforce execution timeouts, and limit calls per session if needed. Paginate large responses with a cursor.

## 6. Privileges

Default to read-only. Put mutating tools in a separate namespace with confirmation (`*_with_confirm` or a flag) and audit logs (when, what, who).

## Pre-Publish Checklist

- [ ] Path and host allowlists (or no filesystem/network access at all)
- [ ] All inputs validated by JSON Schema before execution
- [ ] No secrets in code, output, or logs
- [ ] Output size, timeout, and rate limits
- [ ] Structured error codes (no stack traces)
