import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import bcrypt from 'bcrypt';
import { query } from '../backend/dist/database/client.js';

async function main() {
  const hash = await bcrypt.hash('2029', 10);
  await query('UPDATE portfolio_admins SET password_hash = $1 WHERE email = $2', [
    hash,
    'nagaseshukumarbobbiti@gmail.com',
  ]);
  console.log('Successfully restored admin password to 2029');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
