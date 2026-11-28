# 04. Redundancy Sweeper

Module goal: find duplicated logic, repeated queries, and unnecessary cache dances. Each class has a detection method, risk level, and standard fix.

---

## 🧬 1. Logic Duplication

**Signal:** the same rule lives in two places; editing one drifts from the other.

How to detect:

```bash
# Characteristic names of one policy
rg -in 'discount' --glob '!node_modules'
# Identical literals and magic numbers across files
rg -n '0\.15' --glob '!node_modules'
# Repeated call chains
rg -n 'parseDate\(.*formatDate' --glob '!node_modules' -U
```

Fix:

1. Two copies — extract shared logic and replace both sites with one call (commit `refactor: collapse discount calculation duplication`).
2. Bodies diverged by a third — those are two policies; do not collapse, escalate to the owner.
3. Format or constant duplicate — define once in one module, import everywhere else.

Risk level: **R1**. Duplicates cause number mismatches; after collapsing, verify totals match (see `frontend-craft`).

---

## 🌐 2. Redundant Requests and API Calls

**Signal:** the same data is fetched repeatedly in one flow without need.

How to detect:

```bash
rg -n 'fetch\\(' --glob '!node_modules' -A 2
rg -n 'useQuery\\(.*orders' --glob '!node_modules'
```

Watch for three patterns:

1. **Waterfall:** request B starts after A responds and only filters A. Fix: fetch what is needed upfront or parallelize.
2. **Repeat under same key:** multiple components on a page hit the same endpoint. Fix: shared client cache by key (React Query/SWR or call memoization).
3. **Greeting request:** heavy request on mount "just in case", result unused. Fix: delete it; restore on demand.

Risk level: **R1**. After removing a redundant request, verify screens did not rely on side effects (cache warming, counter updates).

---

## 🔁 3. Duplicate Routes and Aliases

**Signal:** the same response is served from two paths (`/api/orders` and `/api/orders/list`).

How to detect:

```bash
rg -in '@Get|router.get|app.get' --glob '!node_modules' -A 1
```

Fix:

* Delete the alias if clients migrated (check access logs and clients).
* Keep a redirect with a deprecation header and a removal ticket.

Risk level: **R2** for public paths, **R1** for internal ones.

---

## 🗄️ 4. Repeated Database Queries

**Signal:** one transaction reads the same rows multiple times; lists load in N+1 queries.

How to detect:

* Query counter in tests and integration scenarios.
* Manual repo scan: `findMany` inside a loop is forbidden (see `backend-craft`, N+1 law).
* `SELECT` of the same columns twice in one query signals oversight.

Fix:

* Batch fetch `WHERE id = ANY(:ids)` instead of querying per item.
* Store repeatedly read data within a transaction in local variables, not repeated queries.

Risk level: **R1**. Read logic stays unchanged; only query count changes.

---

## ⚡ 5. Unnecessary Memoization and Caching

**Signal:** cache or memo added "just in case", no invalidation exists, storage cost exceeds recomputation cost.

How to detect:

```bash
rg -in 'useMemo|useCallback|memo\\(' --glob '!node_modules' -B 1
rg -in 'cache' --glob '!node_modules'
```

Fix:

* Remove memoization of primitive operations (arithmetic, string concatenation).
* Remove caches without invalidation or measured gains.
* Keep memoization of expensive computations and referential prop equality.

Risk level: **R1**. Verify invalidation correctness for remaining caches.

---

## 📉 6. Duplicate Styles and Tokens

**Signal:** the same color or spacing value is hardcoded in dozens of places instead of a token.

How to detect:

```bash
rg -n '#1[0-9a-f]{5}' --glob '!node_modules' -i   # example: manual hex instead of token
rg -n 'margin: 13px' --glob '!node_modules'
```

Fix: replace manual values with design-system tokens (see `design-intelligence` and `web-ultimate-builder`).

Risk level: **R0** for local replacements in private classes, **R1** for shared tokens.

---

## ✅ Collapse Order

1. Exact code duplicates — first, they give quick wins.
2. Repeated data queries — second, they reduce latency.
3. Duplicate routes and aliases — after checking clients.
4. Unnecessary memoization and styles — last, they are smallest.
