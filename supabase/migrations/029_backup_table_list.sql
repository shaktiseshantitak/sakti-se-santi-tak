-- ====================================================================
-- MIGRATION 029: LET THE GOOGLE-SHEET BACKUP FIND EVERY TABLE
-- ====================================================================
-- The backup used to depend on a fixed list of table names, so a table created later
-- (by a future migration or by hand in Supabase) would silently be missing from the backup.
-- This adds ONE read-only function that returns the names of all tables in the public schema.
--
-- SECURITY: only the server (service_role key) can call it. It is revoked from the public,
-- anon and authenticated roles, so visitors and logged-in customers cannot even learn what
-- tables exist. It returns table NAMES only — no data. No existing table/policy is touched.
-- Safe to re-run.
-- ====================================================================

CREATE OR REPLACE FUNCTION public.list_backup_tables()
RETURNS TEXT[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT COALESCE(array_agg(tablename::text ORDER BY tablename), ARRAY[]::text[])
  FROM pg_catalog.pg_tables
  WHERE schemaname = 'public';
$$;

REVOKE ALL ON FUNCTION public.list_backup_tables() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_backup_tables() TO service_role;
