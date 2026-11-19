# 04. Авторизация и предотвращение IDOR (Authorization & Tenant Isolation)

## 🛡️ Защита от прямого обращения к чужим объектам

1. **Запрет `findUnique` только по публичному ID:**
   * Не ищите объект только по его `id`, если сущность принадлежит конкретному пользователю или организации:
     ```typescript
     // ПЛОХО (IDOR уязвимость)
     const invoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });

     // НАДЕЖНО
     const invoice = await prisma.invoice.findFirst({
       where: {
         id: req.params.id,
         tenantId: session.organizationId
       }
     });
     ```

2. **Проверка прав строго на сервере:**
   * Никогда не доверяйте заголовкам `X-User-Role` или полям в теле запроса `isAdmin: true`.
   * Извлекайте контекст прав строго из проверенного серверного JWT или сессии в Redis.
