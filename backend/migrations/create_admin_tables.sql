-- Polka Collective — Admin Panel tables migration
-- Preserves existing `enquiries` and `collection_access_requests` tables untouched.
-- Compatible with PostgreSQL 14+ (Supabase).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(120) NOT NULL DEFAULT 'Admin',
  email         VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT admins_email_not_blank CHECK (btrim(email) <> ''),
  CONSTRAINT admins_name_not_blank CHECK (btrim(name) <> '')
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash  VARCHAR(64) NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id
  ON admin_sessions (admin_id);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_active
  ON admin_sessions (token_hash)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID REFERENCES admins(id) ON DELETE SET NULL,
  entity_type VARCHAR(40) NOT NULL,
  entity_id   UUID,
  action      VARCHAR(80) NOT NULL,
  summary     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT aal_entity_type_valid
    CHECK (entity_type IN ('enquiry', 'catalogue_access', 'auth'))
);

CREATE INDEX IF NOT EXISTS idx_aal_created_at
  ON admin_activity_logs (created_at DESC);

CREATE OR REPLACE FUNCTION set_admins_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_admins_updated_at ON admins;
CREATE TRIGGER trg_admins_updated_at
  BEFORE UPDATE ON admins
  FOR EACH ROW
  EXECUTE FUNCTION set_admins_updated_at();

-- Supabase Row Level Security (blocks anon/authenticated PostgREST access; backend owner role bypasses RLS)
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['admins', 'admin_sessions', 'admin_activity_logs'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'PUBLIC') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', tbl);
    END IF;
  END LOOP;
END $$;
