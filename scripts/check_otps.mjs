import dotenv from 'dotenv';
import pg from 'pg';
dotenv.config();

const { Client } = pg;
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await client.connect();
  const admins = await client.query('SELECT id, email, full_name, role_id, is_active, password_hash FROM admin_profiles');
  console.log('ADMIN PROFILES:', JSON.stringify(admins.rows, null, 2));

  const cols = await client.query(`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'admin_otps'
    ORDER BY ordinal_position
  `);
  console.log('ADMIN_OTPS COLUMNS:', JSON.stringify(cols.rows, null, 2));

  const recentOtps = await client.query('SELECT * FROM admin_otps ORDER BY created_at DESC LIMIT 10');
  console.log('RECENT OTPS:', JSON.stringify(recentOtps.rows, null, 2));

  await client.end();
}

main().catch(console.error);
