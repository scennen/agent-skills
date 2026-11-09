-- ============================================================================
-- Backend Craft: Предрелизный аудит безопасности и производительности базы данных
-- ============================================================================

-- 1. Таблицы схемы public без включенного Row Level Security (RLS)
-- Находит таблицы, доступные напрямую через внешние API без политик доступа
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND NOT rowsecurity;

-- 2. Внешние ключи без поддерживающего индекса
-- Находит связи FK, замедляющие JOIN и вызывающие эксклюзивные блокировки
SELECT c.conrelid::regclass AS tbl, a.attname AS col
FROM pg_constraint c
JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
WHERE c.contype = 'f'
  AND NOT EXISTS (
    SELECT 1
    FROM pg_index i
    WHERE i.indrelid = c.conrelid
      AND a.attnum = ANY(i.indkey)
  );

-- 3. Проверка денежных полей с недопустимыми типами FLOAT / REAL
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (column_name ILIKE '%price%' OR column_name ILIKE '%amount%' OR column_name ILIKE '%balance%')
  AND data_type IN ('real', 'double precision', 'float');
