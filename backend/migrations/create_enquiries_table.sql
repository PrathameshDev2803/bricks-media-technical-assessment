-- Polka Collective — Enquiries table migration
-- Compatible with PostgreSQL 14+ (uses pgcrypto gen_random_uuid() fallback / built-in).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS enquiries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              VARCHAR(150) NOT NULL,
  company_name      VARCHAR(200) NOT NULL,
  email             VARCHAR(254) NOT NULL,
  phone             VARCHAR(16) NOT NULL,
  occasion          VARCHAR(100) NOT NULL,
  quantity_required VARCHAR(100) NOT NULL,
  budget_per_hamper NUMERIC(12, 2) NOT NULL,
  message           TEXT,
  privacy_consent   BOOLEAN NOT NULL DEFAULT FALSE,
  consented_at      TIMESTAMPTZ NOT NULL,
  status            VARCHAR(30) NOT NULL DEFAULT 'New',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT enquiries_name_not_blank
    CHECK (btrim(name) <> ''),
  CONSTRAINT enquiries_company_not_blank
    CHECK (btrim(company_name) <> ''),
  CONSTRAINT enquiries_email_not_blank
    CHECK (btrim(email) <> ''),
  CONSTRAINT enquiries_phone_e164_in
    CHECK (phone ~ '^\+91[6-9][0-9]{9}$'),
  CONSTRAINT enquiries_budget_positive
    CHECK (budget_per_hamper > 0 AND budget_per_hamper <= 100000000),
  CONSTRAINT enquiries_privacy_consent_true
    CHECK (privacy_consent IS TRUE),
  CONSTRAINT enquiries_status_valid
    CHECK (status IN ('New', 'Contacted', 'Resolved')),
  CONSTRAINT enquiries_message_length
    CHECK (message IS NULL OR char_length(message) <= 2000)
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created_at
  ON enquiries (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_email
  ON enquiries (email);

CREATE OR REPLACE FUNCTION set_enquiries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON enquiries
  FOR EACH ROW
  EXECUTE FUNCTION set_enquiries_updated_at();

-- Supabase Row Level Security (blocks anon/authenticated PostgREST access; backend owner role bypasses RLS)
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.enquiries FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.enquiries FROM authenticated';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'PUBLIC') THEN
    EXECUTE 'REVOKE ALL ON TABLE public.enquiries FROM PUBLIC';
  END IF;
END $$;
