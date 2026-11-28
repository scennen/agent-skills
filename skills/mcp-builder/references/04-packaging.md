# Module 04: Packaging and Release

## package.json (Node)

```json
{
  "name": "my-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "bin": { "my-mcp-server": "server.mjs" },
  "engines": { "node": ">=18" }
}
```

`npm publish` → `npx my-mcp-server`. For Python, use `pyproject.toml` + entry point + `uvx`.

## .mcp.json for Clients

```json
{
  "mcpServers": {
    "mine": {
      "command": "node",
      "args": ["/abs/path/server.mjs"],
      "env": { "API_KEY": "<from agent env>" }
    }
  }
}
```

Never commit tokens to the repository. Document which env vars are required.

## Debugging

- Write logs only to `stderr` (`stdout` is reserved for JSON-RPC).
- `MCP_DEBUG=1` → verbose logs (without secrets).
- Test manually with `node server.mjs --selftest`, then test with a real client (`claude mcp add …` or IDE config).

## Versioning

Server semver is independent of `protocolVersion`. When changing the protocol, bump the server major version and update capabilities. Keep a CHANGELOG section for added, changed, and removed tools.

## CI Testing

Run `--selftest` (handshake + list + call) as a behavioral test. Add negative fixtures (invalid arguments → `isError`, never a crash).
