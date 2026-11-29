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

  const tables = [
    'site_theme_settings',
    'site_typography_settings',
    'profile_social_links',
    'site_general_settings',
    'navigation_items',
    'sections',
    'section_configurations'
  ];

  for (const t of tables) {
    const cols = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = $1 
      ORDER BY ordinal_position
    `, [t]);
    console.log(`=== TABLE: ${t} ===`);
    console.log(cols.rows.map(r => `${r.column_name} (${r.data_type})`).join(', '));
    const sample = await client.query(`SELECT * FROM ${t} LIMIT 1`);
    console.log(`Sample row count: ${sample.rows.length}`);
    if (sample.rows.length > 0) {
      console.log('Sample keys:', Object.keys(sample.rows[0]));
    }
    console.log('');
  }

  await client.end();
}

main().catch(console.error);
