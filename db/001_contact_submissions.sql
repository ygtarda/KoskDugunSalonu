CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY,
  idempotency_key uuid NOT NULL UNIQUE,
  request_hash text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  email_status text NOT NULL DEFAULT 'pending'
    CHECK (email_status IN ('pending', 'sent', 'failed')),
  email_provider text,
  email_claimed_at timestamptz,
  email_updated_at timestamptz,
  alert_status text CHECK (alert_status IN ('sent', 'failed', 'unconfigured'))
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE contact_submissions FROM PUBLIC;
