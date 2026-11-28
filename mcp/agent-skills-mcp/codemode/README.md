# Cloudflare Code Mode for agent-skills-mcp

Expose the entire collection in a single `execute` tool instead of 168 KB of tool schemas. `agent-skills-mcp` remains a standard MCP server; only the client transport changes.

## Option A — Client-Side Wrapper (`@cloudflare/codemode`)

```ts
// agent.ts — example for Cloudflare Agents SDK (requires @cloudflare/codemode and workerd)
import { codemode } from "@cloudflare/codemode/ai";
import { experimentalCreateMCPClient } from "@ai-sdk/mcp";

const mcp = await experimentalCreateMCPClient({
  transport: { type: "stdio", command: "node", args: ["/path/to/mcp/agent-skills-mcp/src/server.mjs"] }
});
const { system, tools } = codemode({ system: "You are a helpful coding agent.", tools: mcp.tools() });
// Model sees one `execute` tool + TypeScript types generated from gate inputSchemas
```

Execution flow: `execute` → `search("plan-watch")` → locate gate → `execute` calling `run_gate` in a single pass.

## Option B — Server-Side Two-Tool Pattern (Large Catalogs)

For hundreds of skills and gates, expose only `search()` and `execute()` against a machine-readable catalog description:

```
search("landing hero copy")  -> finds persuade-landing + modules
execute(`loadSkill('persuade-landing', { include_references: true })`)
```

This reduces schema context to a few thousand tokens.

## Deploying on Workers

1. `wrangler deploy` is unnecessary for local stdio mode; isolated execution requires the **Worker Loader API** or `@cloudflare/codemode` inside your Agent.
2. Use bindings instead of keys: keep MCP clients and secrets in Worker environment variables, invisible to model-generated code.
3. Set explicit isolate limits (CPU ms, memory); return results via `console.log`.
4. Bundle `skills/` into the Worker as assets/modules and point `AGENT_SKILLS_DIR` to it.

## Honest Limitations

- Code Mode does not replace MCP; the server protocol stays identical.
- Small tool surfaces gain little over native tool definitions.
- `@scennen/agent-skills-mcp` is not published on npm; run it directly from this repository.
