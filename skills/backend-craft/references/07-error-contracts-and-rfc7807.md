# 07. RFC 7807 Error Contracts and UI States

## 📋 1. Standard `application/problem+json` Format

Return `Content-Type: application/problem+json` for all API errors. Every error payload includes these fields:
* `type` — URI identifying the error class;
* `title` — short summary of the error;
* `status` — HTTP status code;
* `detail` — clear explanation without internal stack traces;
* `instance` — failing request path;
* `invalid_params` — array of field-level validation errors.

```json
{
  "type": "https://api.example.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 422,
  "detail": "Request parameters contain validation errors.",
  "instance": "/api/v1/organizations/org-123/members",
  "invalid_params": [
    { "name": "email", "reason": "Provide a valid email address." }
  ]
}
```

---

## 🔄 2. Mapping Server Responses to Six UI States

| HTTP Status | RFC 7807 Error Type | UI Screen State | Client Behavior |
| :---: | :--- | :--- | :--- |
| **`200 OK`** (empty list) | None | **Empty** | Renders guidance copy and primary create CTA |
| **`400` / `422`** | `/errors/validation-failed` | **Error** (inline form) | Displays `invalid_params` under matching inputs |
| **`401 Unauthorized`** | `/errors/unauthorized` | Login redirect | Preserves current URL in `redirect_to` |
| **`403 Forbidden`** | `/errors/no-permission` | **No-Permission (403)** | Explains restriction and hides unavailable controls |
| **`409 Conflict`** | `/errors/optimistic-conflict` | **Partial / Stale** | Prompts refresh without wiping unsaved input |
| **`500 / 503`** | `/errors/internal-server-error` | **Error** (global) | Shows Retry button and rolls back Optimistic UI |

---

## 📡 3. Observability: Structured Logs and RED Metrics

Code without telemetry turns every production incident into guesswork:

1. **Emit JSON logs with stable event names:** Log `{ event, errorCode, attempt }` fields instead of concatenated strings.
2. **Propagate `requestId` and `entryPoint`:** Generate or forward `x-request-id` at ingress. Tag async jobs with `scheduler`, `replay_endpoint`, or `cli`.
3. **Track RED and USE metrics:** Measure Rate, Errors, and Duration per route. Monitor Utilization, Saturation, and Errors for queues and pools.
4. **Enforce a logging allowlist:** Never log passwords, tokens, cookies, API keys, or raw personal data payloads.
