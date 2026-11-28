# Module 02: Syncing API Docs and Examples

## Contract Cycle

1. Source of truth: OpenAPI, JSON Schema, or contract file (`openapi.yml`, `schema.graphql`).
2. Docs and examples are derivatives; any mismatch between them is a bug.

## What to Check

- Every request/response example in docs validates against the schema (use a contract validator script when possible).
- Error codes in docs == error codes in code (RFC 7807 style).
- Auth in examples: schemes and headers match real middleware.
- Defaults and limits in text == defaults in code and config.

## Minimal Gate

```bash
# Check that the contract did not change without doc updates
git diff --name-only | grep -E 'openapi|schema' && echo "Contract changed — update docs in the same PR"
```

## Mismatch Report Format

| Doc | Location | Fact | Decision |
| :--- | :--- | :--- | :--- |
