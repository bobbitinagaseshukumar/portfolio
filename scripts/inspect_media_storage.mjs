import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });
import pg from 'pg';

const { Client } = pg;
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await client.connect();

  for (const t of ['media_assets', 'media_folders', 'project_images', 'achievement_media', 'resume_versions']) {
    const cols = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = $1 
      ORDER BY ordinal_position
    `, [t]);
    console.log(`\n=== TABLE: ${t} ===`);
    console.log(cols.rows.map(r => `${r.column_name} (${r.data_type})`).join(', '));
    const sample = await client.query(`SELECT * FROM ${t} LIMIT 1`);
    console.log(`Row count sample: ${sample.rows.length}`);
    if (sample.rows.length > 0) {
      console.log('Sample row:', sample.rows[0]);
    }
  }

  await client.end();
}

main().catch(console.error);
