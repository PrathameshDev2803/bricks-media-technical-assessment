-- Polka Collective — Collection Access Requests table migration
-- Separate from `enquiries` so admin panel can clearly distinguish
-- Collection Access Requests from general Enquire Now submissions.
-- Compatible with PostgreSQL 14+ (Supabase).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS collection_access_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_type VARCHAR(60) NOT NULL DEFAULT 'Collection Access Request',
  full_name       VARCHAR(150) NOT NULL,
  phone           VARCHAR(16) NOT NULL,
  email           VARCHAR(254) NOT NULL,
  status          VARCHAR(30) NOT NULL DEFAULT 'New',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT car_full_name_not_blank
    CHECK (btrim(full_name) <> ''),
  CONSTRAINT car_email_not_blank
    CHECK (btrim(email) <> ''),
  CONSTRAINT car_phone_e164_in
    CHECK (phone ~ '^\+91[6-9][0-9]{9}$'),
  CONSTRAINT car_submission_type_valid
    CHECK (submission_type = 'Collection Access Request'),
  CONSTRAINT car_status_valid
    CHECK (status IN ('New', 'Contacted', 'Resolved'))
);

CREATE INDEX IF NOT EXISTS idx_car_status_created_at
  ON collection_access_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_car_email
  ON collection_access_requests (email);

CREATE OR REPLACE FUNCTION set_collection_access_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_collection_access_updated_at ON collection_access_requests;
CREATE TRIGGER trg_collection_access_updated_at
  BEFORE UPDATE ON collection_access_requests
  FOR EACH ROW
  EXECUTE FUNCTION set_collection_access_updated_at();

-- Supabase Row Level Security (blocks anon/authenticated PostgREST access; backend owner role bypasses RLS)
ALTER TABLE public.collection_access_requests ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.collection_access_requests FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.collection_access_requests FROM authenticated';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'PUBLIC') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.collection_access_requests FROM PUBLIC';
  END IF;
END $$;
