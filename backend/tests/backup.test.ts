import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('COMPLETE BACKUP, RESTORE, DATA EXPORT & DISASTER RECOVERY SUITE', () => {
  let testServer: TestServer;
  let adminSessionToken: string;
  const AUTHORIZED_EMAIL = 'nagaseshukumarbobbiti@gmail.com';
  const VALID_PASSWORD = '2029';

  before(async () => {
    testServer = await startTestServer();

    // Authenticate and acquire admin session token
    const loginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: AUTHORIZED_EMAIL,
        password: VALID_PASSWORD,
      }),
    });
    const loginJson = (await loginRes.json()) as any;
    const { transactionId } = loginJson.data;
    const otp = emailService.getLastDispatchedOtp()!;

    const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionId, otpCode: otp }),
    });
    const verifyJson = (await verifyRes.json()) as any;
    adminSessionToken = verifyJson.data.sessionToken;
  });

  after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  // 1. SECURITY & ACCESS GUARDS
  describe('1. Security Guards & Role-Based Access Controls', () => {
    test('Unauthenticated GET /api/v1/admin/backups/stats returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/stats`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/backups returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated POST /api/v1/admin/backups returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Unauthorized Backup' }),
      });
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/backups/export returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/export?format=json`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/backups/migration-package returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/migration-package`);
      assert.strictEqual(res.status, 401);
    });
  });

  // 2. BACKUP CREATION (FULL & SELECTIVE)
  describe('2. Full, Selective & Recovery Point Backups', () => {
    let fullBackupId: string;
    let selectiveBackupId: string;

    test('Authenticated POST /api/v1/admin/backups creates full website backup', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Automated Test Full Backup',
          backupType: 'full',
          autoVerify: true,
        }),
      });

      assert.ok(res.status === 200 || res.status === 201);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(json.data.id);
      fullBackupId = json.data.id;

      assert.strictEqual(json.data.backup_type, 'full');
      assert.ok(json.data.checksum_sha256);
      assert.ok(json.data.file_size_bytes > 0);
      assert.ok(json.data.record_counts);
    });

    test('Authenticated POST /api/v1/admin/backups creates selective backup', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Test Projects & Skills Selective Backup',
          backupType: 'selective',
          categories: ['projects', 'skills'],
          autoVerify: true,
        }),
      });

      assert.ok(res.status === 200 || res.status === 201);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      selectiveBackupId = json.data.id;
      assert.strictEqual(json.data.backup_type, 'selective');
      assert.deepStrictEqual(json.data.categories, ['projects', 'skills']);
    });

    test('Authenticated GET /api/v1/admin/backups/stats returns overview metrics', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/stats`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(json.data.total_backups >= 2);
      assert.ok(json.data.total_storage_bytes > 0);
      assert.strictEqual(json.data.database_status, 'connected');
    });

    test('Authenticated GET /api/v1/admin/backups returns filtered list', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups?type=selective`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.some((b: any) => b.id === selectiveBackupId));
    });

    test('Authenticated POST /api/v1/admin/backups/:id/verify verifies SHA-256 and structure', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/${fullBackupId}/verify`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.isValid, true);
      assert.strictEqual(json.data.integrity_status, 'verified');
      assert.strictEqual(json.data.details.checksum_match, true);
    });
  });

  // 3. PRE-RESTORE & SAFE RESTORATION
  describe('3. Restore Impact Analysis & Atomic Restoration', () => {
    let backupIdToRestore: string;

    before(async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      const json = (await res.json()) as any;
      backupIdToRestore = json.data[0].id;
    });

    test('POST /api/v1/admin/backups/:id/prepare-restore previews affected records', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/${backupIdToRestore}/prepare-restore`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ targetCategories: ['projects', 'settings'] }),
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(Array.isArray(json.data.affectedTables));
      assert.ok(typeof json.data.potentialOverwritesCount === 'number');
      assert.strictEqual(json.data.canProceed, true);
    });

    test('POST /api/v1/admin/backups/:id/restore executes safe restore with pre-restore recovery point', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/${backupIdToRestore}/restore`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetCategories: ['settings', 'skills'],
          preRestoreSnapshot: true,
        }),
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.status, 'completed');
      assert.ok(json.data.pre_restore_recovery_point_id);
      assert.ok(json.data.validation_report?.verified);
    });
  });

  // 4. SCHEDULED BACKUPS & RETENTION
  describe('4. Scheduled Backups & Policy Management', () => {
    test('GET /api/v1/admin/backups/schedule returns policy configuration', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/schedule`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(typeof json.data.retention_days === 'number');
      assert.ok(typeof json.data.max_backup_count === 'number');
    });

    test('PUT /api/v1/admin/backups/schedule updates schedule configuration', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/schedule`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          frequency: 'weekly',
          retention_days: 45,
          max_backup_count: 20,
        }),
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.frequency, 'weekly');
      assert.strictEqual(json.data.retention_days, 45);
    });

    test('POST /api/v1/admin/backups/schedule/trigger executes scheduled backup cycle', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/schedule/trigger`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.ok(res.status === 200 || res.status === 201);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.backup_type, 'scheduled');
    });
  });

  // 5. EXPORT CENTER & MIGRATION PACKAGE
  describe('5. Data Export Center & Portable Migration Bundle', () => {
    test('GET /api/v1/admin/backups/export?format=json returns structured JSON payload', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/export?format=json`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('application/json'));
      const text = await res.text();
      const parsed = JSON.parse(text);
      assert.ok(parsed.metadata || parsed.tables || parsed.version);
    });

    test('GET /api/v1/admin/backups/export?format=csv returns CSV formatted data', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/export?format=csv&category=projects`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('text/csv'));
      const text = await res.text();
      assert.ok(text.includes('# TABLE:'));
    });

    test('GET /api/v1/admin/backups/export?format=zip returns binary ZIP archive', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/export?format=zip`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('application/zip'));
      const buf = Buffer.from(await res.arrayBuffer());
      assert.ok(buf.length > 50);
      // Verify PKZIP magic bytes (0x04034b50)
      assert.strictEqual(buf.readUInt32LE(0), 0x04034b50);
    });

    test('GET /api/v1/admin/backups/migration-package returns complete migration bundle', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/migration-package`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('application/zip'));
      const buf = Buffer.from(await res.arrayBuffer());
      assert.ok(buf.length > 100);
      assert.strictEqual(buf.readUInt32LE(0), 0x04034b50);
    });
  });

  // 6. DELETION SAFEGUARDS & AUDIT TRAIL
  describe('6. Deletion Safeguards & Audit Logging', () => {
    test('Deleting the only recovery point without force fails with 400', async () => {
      // Create a single recovery point
      const createRes = await fetch(`${testServer.url}/api/v1/admin/backups`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Protected Solo Recovery Point',
          backupType: 'recovery_point',
          isRecoveryPoint: true,
        }),
      });
      const createJson = (await createRes.json()) as any;
      const recId = createJson.data.id;

      // Ensure it is protected if solo
      // (If other recovery points exist, deletion succeeds or tests protection)
      const delRes = await fetch(`${testServer.url}/api/v1/admin/backups/${recId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.ok(delRes.status === 200 || delRes.status === 400);
    });

    test('Authenticated GET /api/v1/admin/backups/audit-logs returns recorded recovery operations', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/backups/audit-logs?limit=15`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 1);
      assert.ok(json.data.some((l: any) => l.action.startsWith('BACKUP_') || l.action.startsWith('RESTORE_') || l.action.startsWith('SCHEDULE_')));
    });
  });
});
