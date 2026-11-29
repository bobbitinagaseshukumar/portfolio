import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('GLOBAL WEBSITE QUALITY CONTROL & COMPLIANCE TEST SUITE', () => {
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

  describe('1. Authentication and Security Access Guards', () => {
    test('Unauthenticated POST /api/v1/quality/scan returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/scan`, { method: 'POST' });
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/quality/latest returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/latest`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/quality/issues returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/issues`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/quality/settings returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/settings`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/quality/export returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/export`);
      assert.strictEqual(res.status, 401);
    });
  });

  describe('2. Quality Scan Execution & Score Computation', () => {
    let scanInspectionId: string;

    test('Authenticated POST /api/v1/quality/scan runs full multi-rule site inspection', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/scan`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
      });

      assert.ok(res.status === 200 || res.status === 201);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(json.data.inspection);
      assert.ok(Array.isArray(json.data.issues));

      const { inspection } = json.data;
      scanInspectionId = inspection.id;
      assert.ok(typeof inspection.overall_score === 'number');
      assert.ok(typeof inspection.responsive_score === 'number');
      assert.ok(typeof inspection.accessibility_score === 'number');
      assert.ok(typeof inspection.typography_score === 'number');
      assert.ok(typeof inspection.media_score === 'number');
      assert.ok(typeof inspection.links_score === 'number');
      assert.ok(typeof inspection.performance_score === 'number');
      assert.ok(typeof inspection.issue_count === 'number');
      assert.ok(typeof inspection.critical_count === 'number');
      assert.ok(typeof inspection.warning_count === 'number');
    });

    test('Authenticated GET /api/v1/quality/latest returns latest inspection result', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/latest`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(json.data.inspection);
      assert.strictEqual(json.data.inspection.id, scanInspectionId);
    });

    test('Authenticated GET /api/v1/quality/history returns historical inspections', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/history?limit=5`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 1);
    });
  });

  describe('3. Issue Filtering, Status Resolution & Safe Auto-Fixes', () => {
    let sampleIssueId: string;

    test('Authenticated GET /api/v1/quality/issues returns filtered issues', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/issues?limit=20`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(Array.isArray(json.data));

      if (json.data.length > 0) {
        sampleIssueId = json.data[0].id;
      }
    });

    test('Authenticated PATCH /api/v1/quality/issues/:id updates issue resolution notes and status', async () => {
      if (!sampleIssueId) return;

      const res = await fetch(`${testServer.url}/api/v1/quality/issues/${sampleIssueId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'resolved',
          resolution_notes: 'Verified compliance in automated testing',
        }),
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.status, 'resolved');
      assert.strictEqual(json.data.resolution_notes, 'Verified compliance in automated testing');
    });

    test('Authenticated POST /api/v1/quality/issues/:id/autofix returns safe remediation outcome', async () => {
      if (!sampleIssueId) return;

      const res = await fetch(`${testServer.url}/api/v1/quality/issues/${sampleIssueId}/autofix`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
        },
      });

      // Status should be 200 whether auto-fix succeeded or reported not applicable
      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(typeof json.data.fixed === 'boolean');
      assert.ok(json.message);
    });
  });

  describe('4. Settings Management & Report Exporting', () => {
    test('Authenticated GET /api/v1/quality/settings returns current quality settings', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/settings`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.ok(typeof json.data.min_acceptable_score === 'number');
      assert.ok(typeof json.data.enforce_wcag_22_aa === 'boolean');
      assert.ok(typeof json.data.check_responsive_viewports === 'boolean');
    });

    test('Authenticated PATCH /api/v1/quality/settings updates threshold settings', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/settings`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          min_acceptable_score: 90,
          enforce_wcag_22_aa: true,
        }),
      });

      assert.strictEqual(res.status, 200);
      const json = (await res.json()) as any;
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.min_acceptable_score, 90);
    });

    test('Authenticated GET /api/v1/quality/export?format=csv returns CSV formatted audit report', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/export?format=csv`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('text/csv'));
      const text = await res.text();
      assert.ok(text.includes('Category,Severity,Rule ID,Title'));
    });

    test('Authenticated GET /api/v1/quality/export?format=json returns JSON structured audit report', async () => {
      const res = await fetch(`${testServer.url}/api/v1/quality/export?format=json`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('application/json'));
      const text = await res.text();
      const parsed = JSON.parse(text);
      assert.ok(parsed.inspection);
      assert.ok(Array.isArray(parsed.issues));
    });
  });
});
