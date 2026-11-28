# Module 09: Pre-Launch Security and Hardening Checklist

> Complete web security baseline. Never deploy a project to production until every applicable item passes.

---

## Section I: Keys, Database, and Git Hygiene

### 1. Remove Secrets from Client Code
* Execute write or admin API keys **strictly inside the server runtime**.
* Never prefix private tokens with `NEXT_PUBLIC_` or `VITE_` in Next.js or Vite:
  ```typescript
  // ❌ CATASTROPHE: Secret key leaks into browser bundle
  const stripe = new Stripe(process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY);

  // ✅ CORRECT: Executes on server only
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  ```

### 2. Block Public Database Access
* Keep database ports (`5432`, `3306`, `27017`) closed to `0.0.0.0/0`.
* Connect over a private VPC, local socket (`127.0.0.1`), or connection pooler with mandatory SSL (`sslmode=require`).

### 3. Scrub Secrets from Git History
* Ensure `.gitignore` lists `.env`, `.env.*`, `*.pem`, and `id_rsa`.
* Scan all commit history using `gitleaks`:
  ```bash
  gitleaks detect --verbose
  ```
* If any secret entered commit history, **revoke and rotate it immediately**. Deleting a commit does not undo exposure.

### 4. Validate Environment Variables at Build Time
* Fail builds immediately if any required environment variable is missing:
  ```typescript
  import { z } from 'zod';

  const envSchema = z.object({
    DATABASE_URL: z.string().url(),
    STRIPE_SECRET_KEY: z.string().min(1),
    NEXTAUTH_SECRET: z.string().min(32),
  });

  export const env = envSchema.parse(process.env);
  ```

### 5. Expose Only Public Keys Client-Side
* Send only scoped public keys (`anon_key`) to Supabase or Firebase clients. Keep `service_role_key` strictly on the server.

### 6. Enable Row Level Security (RLS)
* Turn on RLS across every database table before shipping:
  ```sql
  ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
  ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
  ```

### 7. Encrypt Sensitive PII and Credentials
* Store identity numbers, personal data, and third-party OAuth tokens encrypted at rest (`AES-256-GCM`).

---

## Section II: Auth, Access Control, and Admin Protection

### 8. Re-Verify Auth and Input on the Server
* Client validation improves UX only; it provides zero security.
* Verify sessions and resource ownership inside every Server Action, Route Handler, or mutation:
  ```typescript
  export async function updateRecord(id: string, data: unknown) {
    const session = await getSession();
    if (!session?.user) throw new Error("401 Unauthorized");
    await verifyOwnership(session.user.id, id);
  }
  ```

### 9. Lock Down Admin Panels
* Never expose admin consoles at predictable paths like `/admin`.
* Protect admin portals with mandatory 2FA/MFA, IP allowlists, and strict server checks for `role === 'SUPERADMIN'`.

### 10. Prevent Insecure Direct Object References (IDOR)
* Never trust a `userId` sent in a request body or query param.
* Read the actor ID **strictly from the signed server session**:
  ```sql
  SELECT * FROM documents WHERE id = :docId AND user_id = :sessionUserId;
  ```

### 11. Block Mass Assignment
* Strip protected fields (`role`, `is_admin`, `balance`) from profile updates using explicit Zod schemas.

### 12. Harden Session Cookies
* Set all required security attributes on session cookies:
  * `HttpOnly` — blocks JavaScript cookie theft via XSS.
  * `Secure` — enforces HTTPS-only transport.
  * `SameSite=Lax` or `Strict` — blocks cross-site request forgery.
  * `__Host-` prefix — prevents subdomain cookie injection.

### 13. Enforce CSRF Protection
* Protect all state-changing routes (`POST`, `PUT`, `DELETE`) with CSRF tokens or strict `Origin` and `Sec-Fetch-Site` header checks.

### 14. Hash Passwords Properly
* Never store plaintext passwords or weak hashes (`MD5`, `SHA-1`, raw `SHA-256`).
* Use `argon2id` or `bcrypt` with cost factor >= 12.

---

## Section III: Attack Defense, Validation, and Payments

### 15. Compute Prices and Totals on the Server
* **Strictly forbidden:** Accepting prices or totals from the browser (`<input type="hidden" name="price" value="5000">`). Attackers can change `5000` to `1` in DevTools.
* **Correct:** Send item IDs and quantities only. Let the server read prices from the database and pass verified totals to Stripe or YooKassa.

### 16. Enforce Rate Limiting
* Throttle `/api/auth/login` and `/api/auth/reset-password` to at most 5 attempts per 15 minutes using Redis or Upstash Ratelimit.

### 17. Protect Forms from Bots
* Defend public forms using Cloudflare Turnstile or hidden honeypot fields.

### 18. Parameterize Every SQL Query
* Never concatenate untrusted strings into SQL. Always use bound parameters (`$1, $2`) or typed ORMs (Prisma, Drizzle).

### 19. Validate All Incoming Data
* Parse every `body`, `query`, and route `params` object against strict validation schemas.

### 20. Escape and Sanitize User HTML (XSS)
* Pass user-generated HTML or Markdown through `DOMPurify` before rendering.
* Never pass unsanitized input to `dangerouslySetInnerHTML`.

---

## Section IV: API, File Uploads, Headers, and CORS

### 21. Restrict File Upload Types and Sizes
* Cap upload file sizes (maximum 5 MB for images).
* Inspect file Magic Bytes rather than trusting `.png` extensions.
* Store uploaded files inside isolated S3 buckets under generated UUID filenames.

### 22. Configure Strict CORS Rules
* **Forbidden:** Combining `Access-Control-Allow-Origin: *` with authenticated cookies or credentials.
* **Correct:** Whitelist exact origins explicitly:
  ```typescript
  const allowedOrigins = ['https://app.yourdomain.com', 'https://yourdomain.com'];
  ```

### 23. Send HTTP Security Headers
Configure mandatory security headers in `next.config.js` or Nginx:
```javascript
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline'; object-src 'none';" }
];
```

### 24. Enforce HTTPS and HSTS
* Redirect all unencrypted HTTP traffic to HTTPS automatically.

---

## Section V: Production Hygiene, Dependency Audits, and Testing

### 25. Disable Debug Mode in Production
* Verify `NODE_ENV=production`.
* Hide internal stack traces from client error responses.
* Disable public source maps in production builds so proprietary source code stays private.

### 26. Patch Vulnerable Dependencies
* Run an audit before every production deploy:
  ```bash
  npm audit --production
  ```
* Ship with **0 Critical** and **0 High** dependency vulnerabilities.

### 27. Test Defenses and Write a Security Report
* Run explicit verification tests against security controls:
  1. Unauthenticated request returns `401`.
  2. Cross-user record access returns `403` or `404`.
  3. Burst of 100 requests per second returns `429`.
  4. `<script>alert(1)</script>` payload escapes cleanly without execution.
* Document all verified results in a security report before client handoff.
