# Golden Brief 09: Multi-Tenant RBAC Admin Panel (Enterprise RBAC)

## 📌 Task Passport
- **Domain:** Enterprise security, identity and access management (IAM / RBAC).
- **Interface Mode:** `Operate`.
- **Design Archetype:** *High-Density Technical* / *Swiss Minimalist*.
- **Target Audience:** System administrators and CISO security officers.

---

## 🎯 Product Goal
Manage employee roles, access permissions, and switching between tenant organizations.
Offer: "Centralized role matrix with strict tenant data isolation."

---

## 🏛️ Architecture and Data Requirements
1. **PostgreSQL Row Level Security (RLS):**
   - Bind every table to `tenant_id`.
   - Enforce isolation policy: `CREATE POLICY tenant_isolation_policy ON memberships USING (tenant_id = current_setting('app.current_tenant_id')::uuid)`.
2. **Audit trail:**
   - Store permission changes in an immutable append-only `audit_logs` table.
   - Forbid `UPDATE` and `DELETE` operations on the audit table.
3. **IDOR protection:**
   - Enforce server-side authorization checks on every user role change.

---

## 🖥️ UI Requirements
1. **Role matrix:**
   - Render a matrix intersecting Permissions and Roles (Owner, Admin, Member, Billing).
   - Support fast permission toggles with optimistic UI updates.
2. **Tenant switcher:**
   - Provide a searchable dropdown displaying the active security context.

---

## ✅ Acceptance Criteria
- [ ] Confirm RLS is active on all tables via `security-audit/scripts/check.mjs`.
- [ ] Return an empty result or `403 Forbidden` on cross-tenant API requests.
- [ ] Pass static code analysis with 0 errors.
