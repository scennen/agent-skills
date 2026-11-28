# 04. Authorization and IDOR Prevention

## 🛡️ Blocking Direct Object Reference Leaks

1. **Ban unscoped `findUnique` lookups by public ID:**
   * Never query a user-owned or tenant-owned record by `id` alone:
     ```typescript
     // BAD (IDOR vulnerability)
     const invoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });

     // SAFE
     const invoice = await prisma.invoice.findFirst({
       where: {
         id: req.params.id,
         tenantId: session.organizationId
       }
     });
     ```

2. **Enforce permissions strictly on the server:**
   * Never trust client headers like `X-User-Role` or body flags like `isAdmin: true`.
   * Read user roles solely from a verified server JWT or server-side Redis session.
