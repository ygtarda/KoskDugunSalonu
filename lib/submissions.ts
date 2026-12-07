import { createHash, randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import type { BookingPayload, NotificationStatus } from './contact-contract';

type AlertStatus = 'sent' | 'failed' | 'unconfigured';

interface SubmissionRow {
  id: string;
  request_hash: string;
  email_status: NotificationStatus;
}

let pool: Pool | undefined;

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not configured');

  if (!pool) {
    pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 4000, query_timeout: 5000 });
    pool.on('error', () => console.error('[Contact] Idle database connection failed'));
  }

  return pool;
}

export async function saveSubmission(idempotencyKey: string, payload: BookingPayload) {
  const id = randomUUID();
  const fingerprint = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const { rows: [record] } = await getPool().query<SubmissionRow>(
    `INSERT INTO contact_submissions (id, idempotency_key, request_hash, payload)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (idempotency_key) DO UPDATE
       SET idempotency_key = EXCLUDED.idempotency_key
     RETURNING id, request_hash, email_status`,
    [id, idempotencyKey, fingerprint, JSON.stringify(payload)],
  );

  return {
    id: record.id,
    sameRequest: record.request_hash === fingerprint,
    notification: record.email_status,
  };
}

export async function claimSubmissionEmail(id: string) {
  const result = await getPool().query(
    `UPDATE contact_submissions
       SET email_claimed_at = now()
     WHERE id = $1 AND email_status = 'pending' AND email_claimed_at IS NULL`,
    [id],
  );
  return result.rowCount === 1;
}

export async function updateSubmissionEmailStatus(id: string, status: Exclude<NotificationStatus, 'pending'>, provider: string) {
  await getPool().query(
    `UPDATE contact_submissions
       SET email_status = $2, email_provider = $3, email_updated_at = now()
     WHERE id = $1`,
    [id, status, provider],
  );
}

export async function updateSubmissionAlertStatus(id: string, status: AlertStatus) {
  await getPool().query('UPDATE contact_submissions SET alert_status = $2 WHERE id = $1', [id, status]);
}
