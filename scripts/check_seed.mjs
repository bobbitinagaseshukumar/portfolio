import dotenv from 'dotenv';
import pg from 'pg';
dotenv.config();

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ Error: DATABASE_URL is not set in environment or .env file');
  process.exit(1);
}

async function checkSeed() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    const profile = await client.query('SELECT name, college, degree, cgpa FROM public.profiles LIMIT 1;');
    console.log('Profile:', profile.rows[0]);

    const admin = await client.query('SELECT email, full_name FROM public.admin_profiles LIMIT 1;');
    console.log('Admin user:', admin.rows[0]);

    const cats = await client.query('SELECT count(*) FROM public.document_categories;');
    console.log('Document Categories count:', cats.rows[0].count);
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

checkSeed();
