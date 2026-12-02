# Subagents and the EGM Model

This directory stores subagent profiles for the `agent-skills` collection.
Each profile follows the **EGM (Elephant–Goldfish Model)** without copying external code (see [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md)).

## Elephant and Goldfish

The EGM model separates agent memory and write permissions:

1. **Elephant (Primary Orchestrator).** The main agent holds chat history, task context, and project state files. The Elephant leads stages 0–4 in [`pipeline/intent`](../skills/pipeline/intent/PROMPT.md) and writes no product code before spec approval.
2. **Goldfish (Zero-Memory Subagent).** The subagent starts with zero chat history. It reads only written artifacts and source files to expose blind spots without author bias.
3. **Isolated Worker (`slice-worker`).** The worker implements one approved slice inside an isolated branch.

## Subagent Catalog

| Subagent | EGM Role | Permissions | When to Invoke | Backing Skills |
| :--- | :--- | :--- | :--- | :--- |
| [`intake-scout`](intake-scout.md) | `goldfish` | `read-only` | Stage 0: scan stack, commands, and stage | `pipeline/intake`, `pipeline/intent` |
| [`doubt-critic`](doubt-critic.md) | `goldfish` | `read-only` | Stages 3–5: audit specs across 4 lenses | `pipeline/intent` |
| [`code-reviewer`](code-reviewer.md) | `goldfish` | `read-only` | Pre-merge: review diff risk zones | `engineer/review` |
| [`security-auditor`](security-auditor.md) | `goldfish` | `read-only` | Pre-release: audit 34 security rules | `engineer/security` |
| [`qa-verifier`](qa-verifier.md) | `goldfish` | `read-only` | Stages 5–6: verify acceptance criteria | `qa-engineer`, `qa-engineer/testing` |
| [`cleanup-scout`](cleanup-scout.md) | `goldfish` | `read-only` | Maintenance: classify dead code by risk | `engineer/cleanup` |
| [`slice-worker`](slice-worker.md) | `worker` | `write-isolated` | Stage 5: build one independent slice | `pipeline/builder`, `engineer/frontend`, `engineer/backend` |

## Four Mandatory Rules

1. **Single State Owner.** Only the Elephant updates `PROJECT-STATE.md`, `HANDOFF.md`, and `LEDGER.md`. Subagents never edit these files.
2. **Goldfish Memory Firewall.** The Elephant passes only artifact paths and code paths. It hides chat logs and prior arguments.
3. **Compact Return Contract.** Each subagent returns status, verdict, findings with paths, artifacts, and one next step.
4. **Single-Session Fallback.** If the runtime cannot spawn subagents, the agent executes the same protocol in a fresh chat or the current session.

## CLI and MCP Usage

```bash
# List subagents
node scripts/skills-cli.mjs agents

# Install subagents into an IDE (gemini, claude, cursor, windsurf, codex, local)
node scripts/skills-cli.mjs install-agents --all --ide claude

# Export an Antigravity plugin bundle (skills + agents + rules)
node scripts/skills-cli.mjs export-plugin --target .agent/plugins/agent-skills
```

The MCP server [`server.mjs`](../mcp/agent-skills-mcp/src/server.mjs) exposes profiles via `list_agents`, `load_agent`, and `agent://<name>.md`.
Read the full protocol in [`06-egm-and-subagents.md`](../skills/pipeline/intent/references/06-egm-and-subagents.md).
