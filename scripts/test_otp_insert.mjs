import dotenv from 'dotenv';
import pg from 'pg';
import crypto from 'crypto';
dotenv.config();

const { Client } = pg;
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

const sanitizeIpForDb = (ip) => {
  if (!ip) return null;
  const first = ip.split(',')[0].trim();
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(first) || /^[0-9a-fA-F:]+$/.test(first)) {
    return first;
  }
  return null;
};

async function main() {
  await client.connect();
  console.log('Connected to DB');

  const adminId = '00000000-0000-0000-0000-000000000001';
  const email = 'nagaseshukumarbobbiti@gmail.com';
  const transactionId = crypto.randomUUID();
  const otpHash = crypto.createHash('sha256').update('123456').digest('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
  const resendAvailableAt = new Date(now.getTime() + 60 * 1000);
  const ipAddress = '::1';
  const userAgent = 'Mozilla/5.0';

  console.log('Attempting INSERT 1...');
  try {
    const res = await client.query(
      `INSERT INTO admin_otps (
         admin_id, email, transaction_id, otp_hash, attempts, max_attempts,
         resend_available_at, expires_at, is_verified, ip_address, user_agent
       ) VALUES ($1, $2, $3, $4, 0, 5, $5, $6, false, $7, $8)
       ON CONFLICT (transaction_id) DO UPDATE SET
         otp_hash = EXCLUDED.otp_hash,
         attempts = 0,
         resend_available_at = EXCLUDED.resend_available_at,
         expires_at = EXCLUDED.expires_at`,
      [
        adminId,
        email,
        transactionId,
        otpHash,
        resendAvailableAt.toISOString(),
        expiresAt.toISOString(),
        sanitizeIpForDb(ipAddress),
        userAgent || null,
      ]
    );
    console.log('✅ INSERT 1 succeeded:', res.rowCount);
  } catch (err) {
    console.error('❌ INSERT 1 failed:', err.message);
  }

  // Now test SELECT
  try {
    const sel = await client.query(
      `SELECT admin_id, email, transaction_id, otp_hash, attempts, max_attempts,
              resend_available_at, expires_at, is_verified
       FROM admin_otps
       WHERE transaction_id = $1
       LIMIT 1`,
      [transactionId]
    );
    console.log('SELECT result:', sel.rows);
  } catch (err) {
    console.error('❌ SELECT failed:', err.message);
  }

  // Cleanup test row
  await client.query('DELETE FROM admin_otps WHERE transaction_id = $1', [transactionId]);
  console.log('Cleaned up test row');

  await client.end();
}

main().catch(console.error);
