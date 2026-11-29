import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });
import pg from 'pg';

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  await client.connect();
  const s = await client.query("SELECT * FROM sections ORDER BY created_at");
  console.log('=== sections rows (' + s.rows.length + ') ===');
  console.log(JSON.stringify(s.rows, null, 2));

  const psCols = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'page_sections'");
  console.log('=== page_sections columns ===');
  console.log(psCols.rows.map(r => `${r.column_name} (${r.data_type})`).join(', '));

  const ps = await client.query("SELECT * FROM page_sections");
  console.log('=== page_sections rows (' + ps.rows.length + ') ===');
  console.log(JSON.stringify(ps.rows, null, 2));

  const cfgCols = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'section_configurations'");
  console.log('=== section_configurations columns ===');
  console.log(cfgCols.rows.map(r => `${r.column_name} (${r.data_type})`).join(', '));

  await client.end();
}

run().catch(console.error);
