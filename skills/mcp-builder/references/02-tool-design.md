# Module 02: Tool Design

## Name

Use `verb_noun`, lowercase, no spaces: `read_file`, `create_issue`, `search_docs`. Add at most one domain prefix if needed: `db_query`, `jira_create_issue`.

## description (Critical)

The model selects tools by `description`. Follow the pattern: **what it does; when to use it; what it does NOT do.** Example: "Reads a file by absolute path. Use when you need config contents. Does not list directories (use list_dir) or read binary files > 1 MB."

## inputSchema

Use JSON Schema draft-07: `type: 'object'`, `properties` with types and descriptions for every field, and `required`. Add constraints: `enum` for known options, `minimum`/`maximum` for numbers, and `pattern` for formatted strings (`^[A-Z]+-\d+$`). Reject calls without a valid schema.

## Output

Return short text plus structured JSON inside `text` if needed. Truncate large outputs with `[truncated: N lines]` so the model knows data is incomplete.

## Errors

Return `{ code: 'NOT_FOUND' | 'INVALID_INPUT' | 'FORBIDDEN' | 'INTERNAL', message, hint }` as text with `isError: true`. `hint` tells the model what to change ("path outside allowlist: /data").

## Granularity

One tool equals one responsibility. A "do_everything" tool is hard to select. Let the model compose smaller tools.
