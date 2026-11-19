# Backend: надежность API, транзакции и сервисная логика

`engineer/backend` — специализированный скилл коллекции для создания надежных серверных сервисов и транзакционных API.

Скилл фокусируется на инженерной строгости бэкенда. Он устраняет разрыв между премиальным фронтендом и серверной логикой. Схему данных держит профессия [`database`](../../database/SKILL.md).

---

## 🎯 Назначение и фокус

Скилл гарантирует соблюдение стандартов Staff-инженера на уровне бэкенда:
- **Защита от двойных списаний:** поддержка заголовка `Idempotency-Key` на всех мутирующих эндпоинтах.
- **Производительность больших таблиц:** Keyset-пагинация по индексу `(created_at, id)` вместо медленного `OFFSET`.
- **Транзакционная изоляция:** блокировки `SELECT ... FOR UPDATE` против состояний гонки и двойного расходования средств.
- **Стандартизированные ошибки:** спецификация RFC 7807 Problem Details с прямой трансляцией в 6 состояний клиентского интерфейса.
- **Оптимистичные блокировки:** контроль версий записи (`version = version + 1`) для предотвращения потери данных.
- **Предотвращение N+1:** пакетная загрузка связанных сущностей за один запрос.

---

## 🛠️ Структура скилла

```
skills/engineer/backend/
├── PROMPT.md                 # Главный манифест и 6 законов бэкенда
├── README.md                # Это руководство
├── data/
│   ├── backend-patterns.csv # Каталог архитектурных паттернов бэкенда
│   └── backend-antipatterns.csv # Реестр антипаттернов
├── references/
│   ├── 02-transactions-races.md            # Транзакции, FOR UPDATE, CHECK-ограничения
│   ├── 03-idempotency.md                   # Идемпотентность и вебхуки (processed_events)
│   ├── 04-authz-idor.md                    # Авторизация, IDOR, мультитенантность
│   ├── 05-queries.md                       # Keyset-пагинация и защита от N+1
│   ├── 06-jobs-timeouts.md                 # Фоновые воркеры и Transactional Outbox
│   ├── 07-idempotency-and-transactions.md  # Полный модуль: idempotency_keys и Outbox
│   ├── 08-pagination-and-n-plus-one.md     # Полный модуль: keyset-пагинация, DataLoader
│   ├── 09-error-contracts-and-rfc7807.md   # Полный модуль: RFC 7807 и 6 состояний UI
│   └── 10-optimistic-concurrency.md        # Полный модуль: версии записей и 409 Conflict
└── scripts/
    └── search.mjs           # Поисковый движок по каталогам
```

---

## ⚡ Быстрый старт

Используйте встроенный поисковик для нахождения архитектурных шаблонов:

```bash
# Поиск паттернов идемпотентности и защиты от гонок
node skills/engineer/backend/scripts/search.mjs "idempotency key transaction" --domain backend

# Поиск готовых схем PostgreSQL под задачу
node skills/database/scripts/search.mjs "billing subscription organization" --domain schema
```
