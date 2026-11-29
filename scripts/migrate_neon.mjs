import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import pg from 'pg';
dotenv.config();

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ Error: DATABASE_URL is not set in environment or .env file');
  process.exit(1);
}

async function runMigration() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL database.');

    // 1. Create storage schema mock if referenced
    await client.query(`
      CREATE SCHEMA IF NOT EXISTS storage;
      CREATE TABLE IF NOT EXISTS storage.buckets (
        id VARCHAR PRIMARY KEY,
        name VARCHAR NOT NULL,
        public BOOLEAN DEFAULT true
      );

      DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'anon') THEN
          CREATE ROLE anon NOLOGIN;
        END IF;
        IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'authenticated') THEN
          CREATE ROLE authenticated NOLOGIN;
        END IF;
        IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'service_role') THEN
          CREATE ROLE service_role NOLOGIN;
        END IF;
      END $$;
    `);

    // 2. Read all_migrations.sql
    const sqlPath = path.resolve('supabase', 'migrations', 'all_migrations.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');

    console.log(`Running all_migrations.sql (${sql.length} characters)...`);

    // Run the full migration script
    await client.query(sql);

    console.log('✅ all_migrations.sql executed successfully!');

    // Verify created tables
    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    console.log('\nCreated tables in public schema:');
    res.rows.forEach(r => console.log(' -', r.table_name));

  } catch (err) {
    console.error('❌ Migration failed:', err);
  } finally {
    await client.end();
  }
}

runMigration();
