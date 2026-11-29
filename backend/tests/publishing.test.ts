import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('CONTENT VALIDATION, PREVIEW, DRAFTS, PUBLISHING & CHANGE MANAGEMENT SUITE', () => {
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

  // 1. PUBLIC & AUTHENTICATION GUARDS
  describe('1. Publishing Status & Security Guards', () => {
    test('GET /api/v1/status returns public live status', async () => {
      const res = await fetch(`${testServer.url}/api/v1/status`);
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.isLive, true);
    });

    test('Unauthenticated access to /api/v1/admin/publishing/status returns 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/status`);
      assert.strictEqual(res.status, 401);
    });

    test('Authenticated admin gets publishing overview metrics', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/status`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(typeof body.data.draftCount === 'number');
      assert.ok(typeof body.data.publishedCount === 'number');
      assert.ok(typeof body.data.scheduledCount === 'number');
      assert.ok(Array.isArray(body.data.modulesNavigation));
      assert.ok(body.data.modulesNavigation.length >= 8);
    });
  });

  // 2. DRAFT LIFECYCLE & AUTOSAVE
  describe('2. Draft Staging, Autosave & Discard Lifecycle', () => {
    test('POST /api/v1/admin/publishing/drafts stages an autosaved draft', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/drafts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'projects',
          entityId: 'proj-neural-engine',
          title: 'Neural Reasoning Engine v2.0 Staged Draft',
          draftData: {
            title: 'Neural Reasoning Engine v2.0',
            description: 'Next-gen autonomous multi-agent reasoning graph',
            liveUrl: 'https://github.com/bobbitinagaseshukumar',
          },
          publishedSnapshot: {
            title: 'Neural Decision Engine',
            description: 'Initial decision engine implementation',
          },
          isAutosaved: true,
          changeSummary: 'Upgraded neural engine title and live repository URL',
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.entity_type, 'projects');
      assert.strictEqual(body.data.is_autosaved, true);
    });

    test('GET /api/v1/admin/publishing/drafts/:entityType/:entityId retrieves staged draft and diff', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/publishing/drafts/projects/proj-neural-engine`,
        {
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.draft.entity_id, 'proj-neural-engine');
      assert.ok(body.data.diff);
      assert.ok(body.data.diff.modifications.length >= 1);
    });

    test('DELETE /api/v1/admin/publishing/drafts/:entityType/:entityId discards the staged draft', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/publishing/drafts/projects/proj-neural-engine`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.discarded, true);
    });
  });

  // 3. PRE-FLIGHT VALIDATION ENGINE
  describe('3. Validation Engine & Issue Detection', () => {
    test('Validates required fields and reports missing title error', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'projects',
          data: {
            title: '', // Empty required title
            githubUrl: 'not-a-valid-url', // Malformed URL
          },
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.isValid, false);
      assert.ok(body.data.errorCount >= 2);
    });

    test('Validates correctly formatted data and passes', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'projects',
          data: {
            title: 'Autonomous Subagent Swarm Architecture',
            githubUrl: 'https://github.com/bobbitinagaseshukumar',
            description: 'Scalable multi-agent coordination architecture.',
          },
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.isValid, true);
      assert.strictEqual(body.data.errorCount, 0);
    });
  });

  // 4. VISUAL COMPARISON ENGINE
  describe('4. Visual Comparison Diff Generation', () => {
    test('POST /api/v1/admin/publishing/compare computes field modifications, additions, and removals', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          previousData: {
            title: 'Old Title',
            tagline: 'Old Tagline',
            deprecatedField: 'Removed',
          },
          newData: {
            title: 'New Upgraded Title',
            tagline: 'Old Tagline', // Unchanged
            newFeature: 'Added Feature',
          },
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.hasChanges, true);
      assert.ok(body.data.additions.includes('newFeature'));
      assert.ok(body.data.removals.includes('deprecatedField'));
      assert.strictEqual(body.data.modifications[0].field, 'title');
    });
  });

  // 5. SAFE PUBLISHING EXECUTION
  describe('5. Safe Publishing Process & Dependency Verification', () => {
    test('Blocks publishing with 422 if payload contains critical validation errors', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'projects',
          entityId: 'proj-broken',
          dataToPublish: {
            title: '', // Missing required title
            githubUrl: 'invalid-url-scheme',
          },
        }),
      });
      assert.strictEqual(res.status, 422);
      const body = (await res.json()) as any;
      assert.strictEqual(body.error?.code, 'PRE_PUBLISH_VALIDATION_FAILED');
    });

    test('Succeeds with valid payload and records revision snapshot', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'site_branding',
          entityId: 'brand-main',
          changeSummary: 'Published updated brand emblem typography',
          dataToPublish: {
            brand_name: 'Naga Seshu Kumar',
            brand_monogram: 'NSK',
          },
          previousSnapshot: {
            brand_name: 'Seshu Kumar',
          },
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(body.data.publishedAt);
      assert.ok(body.data.revision);
      assert.ok(body.data.publishingEvent);
    });
  });

  // 6. SCHEDULED PUBLICATIONS QUEUE
  describe('6. Scheduled Publications Queue Management', () => {
    let scheduledId: string;

    test('Rejects scheduling with past timestamp with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'projects',
          title: 'Past Release',
          payload: { title: 'Old' },
          scheduledAt: new Date(Date.now() - 100000).toISOString(),
        }),
      });
      assert.strictEqual(res.status, 400);
      const body = (await res.json()) as any;
      assert.strictEqual(body.error?.code, 'INVALID_SCHEDULE_TIME');
    });

    test('Succeeds scheduling for future date and returns queue item', async () => {
      const futureDate = new Date(Date.now() + 86400000 * 7).toISOString(); // 7 days in future
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          entityType: 'experience',
          title: 'Promote Student Technical Lead Position',
          payload: { role: 'Lead Architect', status: 'published' },
          scheduledAt: futureDate,
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.status, 'scheduled');
      scheduledId = body.data.id;
    });

    test('GET /api/v1/admin/publishing/schedules lists scheduled items', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/schedules`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.ok(Array.isArray(body.data));
      assert.ok(body.data.some((s: any) => s.id === scheduledId));
    });

    test('POST /api/v1/admin/publishing/schedules/:id/publish-now releases immediately', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/admin/publishing/schedules/${scheduledId}/publish-now`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.status, 'published');
    });
  });

  // 7. REVISION HISTORY & SAFE ROLLBACK
  describe('7. Revision History & Audit Rollback', () => {
    let testRevisionId: string;

    before(async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/history`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      const body = (await res.json()) as any;
      if (body.data && body.data.length > 0) {
        testRevisionId = body.data[0].id;
      }
    });

    test('POST /api/v1/admin/publishing/rollback safely restores snapshot and records rollback event', async () => {
      assert.ok(testRevisionId, 'Revision ID should be available for test');
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/rollback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ revisionId: testRevisionId }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.restoredRevisionId, testRevisionId);
      assert.ok(body.data.newRevision.revision_summary.includes('ROLLBACK'));
    });
  });

  // 8. MAINTENANCE MODE & AVAILABILITY
  describe('8. Website Maintenance Gate & Availability', () => {
    test('GET /api/v1/admin/publishing/maintenance retrieves maintenance configuration', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/maintenance`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.ok(typeof body.data.is_maintenance_mode === 'boolean');
      assert.ok(Array.isArray(body.data.maintenance_bypass_routes));
    });

    test('POST /api/v1/admin/publishing/maintenance updates maintenance state', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/publishing/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          isMaintenanceMode: true,
          maintenanceMessage: 'System undergoes scheduled performance optimization.',
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.is_maintenance_mode, true);

      // Restore back to normal mode
      await fetch(`${testServer.url}/api/v1/admin/publishing/maintenance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ isMaintenanceMode: false }),
      });
    });
  });
});
