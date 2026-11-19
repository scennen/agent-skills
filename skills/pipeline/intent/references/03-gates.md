# Ворота: исполняемые проверки

Блокирующие ворота — не обещания в чате, а коды выхода утилит.

Ворота стадий подтверждаются не обещаниями агента в чате, а кодом выхода утилиты:

```bash
# Паспорт проекта и блокирующие ворота авто-режима (Стадия 0)
node skills/intent-pipeline/scripts/gate.mjs 0 docs/plans/<slug>

# Проверка готовности брифа (Стадия 1)
node skills/intent-pipeline/scripts/gate.mjs 1 docs/plans/<slug>

# Проверка полноты спецификации и критериев приемки (Стадия 3)
node skills/intent-pipeline/scripts/gate.mjs 3 docs/plans/<slug>

# Проверка плана срезов и чекбоксов (Стадия 4)
node skills/intent-pipeline/scripts/gate.mjs 4 docs/plans/<slug>

# Проверка закрытия всех критериев срезов (Стадия 5)
node skills/intent-pipeline/scripts/gate.mjs 5 docs/plans/<slug>
```

---

---

См. также: [SKILL.md](../../SKILL.md) · [01-rhythm.md](01-rhythm.md) · [02-stages-detail.md](02-stages-detail.md)
