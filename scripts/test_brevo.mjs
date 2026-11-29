import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.BREVO_API_KEY || process.env.BREVO_SMTP_KEY;
const smtpUser = process.env.BREVO_SMTP_USER || process.argv[2];

console.log('========================================================');
console.log('🧪 Brevo Connection & Diagnostic Tester');
console.log('========================================================');

if (!apiKey) {
  console.log('❌ Error: BREVO_API_KEY or BREVO_SMTP_KEY not found in environment.');
  console.log('Please set it in backend/.env or export it.');
  process.exit(1);
}

const isSmtpKey = apiKey.startsWith('xsmtpsib-');
console.log(`Key Type:  ${isSmtpKey ? 'SMTP Relay Key (xsmtpsib-...)' : 'REST API Key (xkeysib-...)'}`);
console.log(`SMTP User: ${smtpUser || '(None specified. Pass as: node scripts/test_brevo.mjs <brevo-login-email>)'}`);
console.log('--------------------------------------------------------');

async function testApi() {
  console.log('\n[1/2] Testing Brevo REST API endpoint (https://api.brevo.com/v3/account)...');
  try {
    const res = await fetch('https://api.brevo.com/v3/account', {
      headers: {
        'api-key': apiKey,
        'accept': 'application/json',
      },
    });
    console.log(`HTTP Status: ${res.status} ${res.statusText}`);
    const data = await res.json();
    if (res.ok) {
      console.log('✅ Brevo REST API authenticated successfully!');
      console.log(`   Account: ${data.email} | Plan: ${data.plan?.[0]?.type || 'Free'}`);
      return true;
    } else {
      console.log(`ℹ️ Note: REST API responded with: ${data.message || JSON.stringify(data)}`);
      return false;
    }
  } catch (err) {
    console.log('❌ REST API test error:', err.message);
    return false;
  }
}

async function testSmtp() {
  console.log('\n[2/2] Testing Brevo SMTP Relay (smtp-relay.brevo.com:587)...');
  if (!smtpUser) {
    console.log('ℹ️ To test SMTP relay, please provide your Brevo login email:');
    console.log('   node scripts/test_brevo.mjs your-email@domain.com');
    console.log('   OR set BREVO_SMTP_USER=your-email@domain.com in backend/.env');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: {
      user: smtpUser,
      pass: apiKey,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  try {
    console.log(`Verifying SMTP credentials for user: ${smtpUser}...`);
    await transporter.verify();
    console.log('✅ Brevo SMTP connection verified successfully!');
  } catch (err) {
    console.log('❌ SMTP Verification failed:', err.message);
  }
}

async function main() {
  await testApi();
  await testSmtp();
  console.log('\n========================================================\n');
}

main();
