import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('WEBSITE ANALYTICS, PERFORMANCE MONITORING & ERROR TRACKING SUITE', () => {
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

  // 1. PUBLIC INGESTION ENDPOINTS
  describe('1. Public Analytics & Telemetry Ingestion', () => {
    test('POST /api/v1/analytics/collect records single visitor event', async () => {
      const res = await fetch(`${testServer.url}/api/v1/analytics/collect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36',
          Referer: 'https://google.com/search?q=seshu+kumar',
        },
        body: JSON.stringify({
          sessionId: 'test-sess-1',
          visitorId: 'test-vis-1',
          eventType: 'page_view',
          path: '/projects',
          durationSeconds: 15,
        }),
      });

      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.recordedCount, 1);
    });

    test('POST /api/v1/analytics/collect accepts batched visitor events', async () => {
      const res = await fetch(`${testServer.url}/api/v1/analytics/collect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/605.1.15',
          Referer: 'https://github.com/bobbitinagaseshukumar',
        },
        body: JSON.stringify({
          events: [
            {
              sessionId: 'test-sess-2',
              visitorId: 'test-vis-2',
              eventType: 'section_view',
              path: '/',
              entityType: 'section',
              entityId: 'skills',
            },
            {
              sessionId: 'test-sess-2',
              visitorId: 'test-vis-2',
              eventType: 'project_click',
              path: '/',
              entityType: 'project',
              entityId: 'proj-ml-agent',
              entityTitle: 'Autonomous Multi-Agent AI System',
            },
            {
              sessionId: 'test-sess-2',
              visitorId: 'test-vis-2',
              eventType: 'resume_download',
              path: '/',
              entityType: 'resume',
              entityId: 'resume-1',
              entityTitle: 'Naga Seshu Kumar Resume 2026',
            },
          ],
        }),
      });

      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.recordedCount, 3);
    });

    test('POST /api/v1/analytics/vitals records and rates Core Web Vitals', async () => {
      const res = await fetch(`${testServer.url}/api/v1/analytics/vitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: 'test-sess-1',
          metricType: 'LCP',
          value: 1450,
          route: '/',
          deviceType: 'desktop',
        }),
      });

      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.metric_type, 'LCP');
      assert.strictEqual(body.data.rating, 'good');
    });

    test('POST /api/v1/analytics/vitals validates required parameters', async () => {
      const res = await fetch(`${testServer.url}/api/v1/analytics/vitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metricType: 'CLS',
          // missing value and route
        }),
      });

      assert.strictEqual(res.status, 400);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, false);
    });

    test('POST /api/v1/analytics/errors records client error and redacts secrets', async () => {
      const res = await fetch(`${testServer.url}/api/v1/analytics/errors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorType: 'FRONTEND_RUNTIME',
          message: 'Failed to mount 3D shader with password: SuperSecretPassword123!',
          stackTrace: 'Error at ShaderCanvas (token=ey123456789012345.1234567890.123456)',
          route: '/projects/3d-engine',
          statusCode: 500,
          severity: 'error',
        }),
      });

      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(!body.data.message.includes('SuperSecretPassword123!'));
      assert.ok(body.data.message.includes('[REDACTED]'));
    });
  });

  // 2. SECURITY & AUTHORIZATION GUARDS
  describe('2. Security & Role-Based Authorization Guards', () => {
    test('Unauthenticated GET /api/v1/admin/analytics/overview returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/overview`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/analytics/projects returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/projects`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/analytics/performance returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/performance`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated GET /api/v1/admin/analytics/errors returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/errors`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated PUT /api/v1/admin/analytics/settings returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_enabled: false }),
      });
      assert.strictEqual(res.status, 401);
    });
  });

  // 3. ADMIN ANALYTICS DASHBOARD & OVERVIEW
  describe('3. Admin Analytics Overview & Aggregation', () => {
    test('GET /api/v1/admin/analytics/overview returns aggregated metrics', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/overview?timeRange=7d`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(body.data.summary);
      assert.ok(typeof body.data.summary.uniqueVisitors === 'number');
      assert.ok(typeof body.data.summary.pageViews === 'number');
      assert.ok(Array.isArray(body.data.timeSeries));
      assert.ok(body.data.trafficSources);
      assert.ok(body.data.deviceDistribution);
      assert.ok(Array.isArray(body.data.recentActivity));
    });

    test('GET /api/v1/admin/analytics/overview?timeRange=today groups hourly', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/overview?timeRange=today`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data.timeSeries));
    });
  });

  // 4. PROJECT & CONTENT PERFORMANCE INSIGHTS
  describe('4. Project & Content Performance Insights', () => {
    test('GET /api/v1/admin/analytics/projects returns project analytics', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/projects`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data));

      // Verify the recorded project interaction from step 1 is present
      const project = body.data.find((p: any) => p.projectId === 'proj-ml-agent');
      assert.ok(project);
      assert.strictEqual(project.title, 'Autonomous Multi-Agent AI System');
      assert.ok(project.detailViews >= 1);
    });

    test('GET /api/v1/admin/analytics/documents returns resume and certificate stats', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/documents`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(body.data.resumeDownloads >= 1);
      assert.ok(Array.isArray(body.data.recentDocumentEvents));
    });
  });

  // 5. WEB VITALS & API PERFORMANCE TELEMETRY
  describe('5. Performance Telemetry & Web Vitals', () => {
    test('GET /api/v1/admin/analytics/performance returns web vitals and latency', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/performance`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(body.data.webVitals);
      assert.ok(body.data.webVitals.LCP);
      assert.strictEqual(body.data.webVitals.LCP.rating, 'good');
      assert.ok(body.data.apiLatency);
      assert.ok(Array.isArray(body.data.slowEndpoints));
    });
  });

  // 6. ERROR MONITORING & RESOLUTION
  describe('6. Error Monitoring, Frequency Tracking & Resolution', () => {
    let capturedErrorId: string;

    test('GET /api/v1/admin/analytics/errors returns captured system errors', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/errors`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data.errors));
      assert.ok(body.data.totalCount >= 1);

      const err = body.data.errors[0];
      capturedErrorId = err.id;
      assert.ok(capturedErrorId);
    });

    test('PATCH /api/v1/admin/analytics/errors/:id updates resolution status', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/analytics/errors/${capturedErrorId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminSessionToken}`,
          },
          body: JSON.stringify({
            status: 'resolved',
            resolutionNotes: 'Fixed Three.js shader uniform bindings and updated WebGL context.',
          }),
        }
      );

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.status, 'resolved');
      assert.strictEqual(
        body.data.resolution_notes,
        'Fixed Three.js shader uniform bindings and updated WebGL context.'
      );
    });
  });

  // 7. ALERTS, THRESHOLDS & SETTINGS
  describe('7. Monitoring Alerts & Privacy Settings', () => {
    test('GET and PUT /api/v1/admin/analytics/settings manages privacy controls', async () => {
      const getRes = await fetch(`${testServer.url}/api/v1/admin/analytics/settings`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(getRes.status, 200);
      const getBody = (await getRes.json()) as any;
      assert.strictEqual(getBody.data.is_enabled, true);
      assert.strictEqual(getBody.data.anonymize_ip, true);

      // Update settings
      const putRes = await fetch(`${testServer.url}/api/v1/admin/analytics/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          retention_days: 180,
          alert_slow_api_threshold_ms: 2500,
        }),
      });

      assert.strictEqual(putRes.status, 200);
      const putBody = (await putRes.json()) as any;
      assert.strictEqual(putBody.data.retention_days, 180);
      assert.strictEqual(putBody.data.alert_slow_api_threshold_ms, 2500);
    });

    test('GET /api/v1/admin/analytics/alerts returns monitoring alerts', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/analytics/alerts`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data));
    });
  });

  // 8. DATA EXPORT
  describe('8. Analytics Data Export', () => {
    test('GET /api/v1/admin/analytics/export?format=csv returns valid CSV stream', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/analytics/export?format=csv&timeRange=7d`,
        {
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('text/csv'));
      const text = await res.text();
      assert.ok(text.includes('Timestamp,Event Type,Entity Type'));
    });

    test('GET /api/v1/admin/analytics/export?format=json returns valid JSON', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/analytics/export?format=json&timeRange=7d`,
        {
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('application/json'));
      const json = (await res.json()) as any;
      assert.ok(json.summary);
      assert.ok(Array.isArray(json.recentActivity));
    });
  });
});
