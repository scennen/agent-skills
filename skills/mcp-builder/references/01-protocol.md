# Module 01: MCP Protocol (JSON-RPC 2.0)

## Framing

- **stdio:** one JSON-RPC message per line (newline-delimited). The server reads `stdin` and writes `stdout`. Write logs only to `stderr`, or you will break the parser.
- **streamable-HTTP:** HTTP POST to a single endpoint. Return JSON or an SSE stream for long-running operations.

## Handshake

1. Client → `initialize { protocolVersion, capabilities, clientInfo }`.
2. Server → `result { protocolVersion, capabilities, serverInfo }`.
3. Client → `notifications/initialized` (then `tools/list` and `tools/call` become active).

Protocol version: negotiated during `initialize`. The server returns its version, and the client decides compatibility. Do not handle work before `initialized`.

## Calls

- `tools/list` → `{ tools: [ { name, description, inputSchema } ] }`
- `tools/call { name, arguments }` → `{ content: [ { type: 'text', text } ], isError? }`
- `resources/list` / `resources/read { uri }`
- `prompts/list` / `prompts/get { name, arguments }`

## Capabilities

Declare only what you implement: `capabilities: { tools: {}, resources: { subscribe?: boolean }, prompts: {} }`. Unimplemented promises break the contract.

## JSON-RPC Errors

`-32700` parse error · `-32601` method not found · `-32602` invalid params · `-32603` internal. Return domain errors as `isError: true` with `{code, message, hint}` inside `content`, not as JSON-RPC errors. Models understand them better.

## Verification

Responses are byte- and line-sensitive. End every message with `\n`, disable pretty-printing, and use UTF-8.
