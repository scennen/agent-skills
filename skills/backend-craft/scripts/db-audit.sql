-- ============================================================================
-- Backend Craft: Pre-release database security and performance audit
-- ============================================================================

-- 1. Public schema tables missing Row Level Security (RLS)
-- Finds tables directly exposed via external APIs without access policies
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND NOT rowsecurity;

-- 2. Foreign keys missing a supporting index
-- Finds FK constraints that slow JOIN queries and trigger exclusive locks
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

-- 3. Monetary columns using forbidden FLOAT / REAL types
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (column_name ILIKE '%price%' OR column_name ILIKE '%amount%' OR column_name ILIKE '%balance%')
  AND data_type IN ('real', 'double precision', 'float');
