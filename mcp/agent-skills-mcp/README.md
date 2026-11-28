# Agent Skills MCP — Skill Collection as an MCP Server

> Zero-dep stdio MCP server over a local clone of `agent-skills`. Exposes skill discovery, `SKILL.md`/references loading, and allowlisted collection gates with no shell or network access.

## Tools

| Tool | Example Arguments | Output |
| :--- | :--- | :--- |
| `list_skills` | `{}` | JSON array `{name, version, description}` for all skills |
| `load_skill` | `{"name":"test-craft","include_references":true}` | `SKILL.md` (+ all `references/*.md` inline) |
| `run_gate` | `{"gate":"plan-watch","root":"/abs/path","args":["--staged"]}` | `{gate, root, exit, output}` |

**Gate allowlist** (only these execute, arguments are validated, no shell): `plan-watch` (`test-craft`), `test-scan` (`test-craft`), `diff-risk-scan` (`code-review-craft`), `budget-check` (`context-craft`), `dep-audit` (`dep-hygiene`). `root` is an absolute project path.

## Resources

`skill://<name>/SKILL.md` · `skill://<name>/README.md` · `skill://<name>/references/<file>.md` — native MCP read access to skill files.

## Setup

Run from a cloned repository (skills are read from `../../../skills`; override via `AGENT_SKILLS_DIR`):

```json
{
  "mcpServers": {
    "agent-skills": {
      "command": "node",
      "args": ["<repo-path>/mcp/agent-skills-mcp/src/server.mjs"]
    }
  }
}
```

Self-test: `node mcp/agent-skills-mcp/src/server.mjs --selftest`.

## Honest Limitations

- Skills are behavioral specs, not executable code: MCP mode provides **knowledge** (`SKILL.md`/references) and **zero-dep gates**.
- Not published to npm (`private: true`); run from your clone or fork.
- Stdio transport only; see `codemode/` for streamable-HTTP and Cloudflare Code Mode.
