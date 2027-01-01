-- Polka Collective — Supabase Row Level Security (RLS) hardening migration
-- Blocks direct PostgREST / Supabase Data API access via `anon` and `authenticated` roles
-- while preserving full access for the backend API (which connects via DATABASE_URL as
-- table owner / `postgres` / `service_role`, bypassing RLS unless FORCE RLS is enabled).
-- Safe to run multiple times and safe on standard non-Supabase PostgreSQL.

DO $$
DECLARE
  tbl text;
  target_tables text[] := ARRAY[
    'enquiries',
    'collection_access_requests',
    'admins',
    'admin_sessions',
    'admin_activity_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY target_tables LOOP
    IF EXISTS (
      SELECT 1
      FROM pg_tables
      WHERE schemaname = 'public' AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      EXECUTE format('ALTER TABLE public.%I NO FORCE ROW LEVEL SECURITY', tbl);

      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
      END IF;

      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
      END IF;

      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'PUBLIC') THEN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', tbl);
      END IF;
    END IF;
  END LOOP;
END $$;
