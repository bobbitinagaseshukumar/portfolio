import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, TestServer } from './helpers';

test('EXPERIENCE API TEST SUITE', async (t) => {
  let testServer: TestServer;

  t.before(async () => {
    testServer = await startTestServer();
  });

  t.after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  await t.test('GET /api/v1/experience returns baseline published experiences', async () => {
    const res = await fetch(`${testServer.url}/api/v1/experience`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 2, 'Should have baseline experience entries');

    const first = body.data[0];
    assert.ok(first.title);
    assert.ok(first.company_name);
    assert.ok(first.category);
    assert.ok(first.experience_type);
    assert.ok(Array.isArray(first.responsibilities));
    assert.ok(Array.isArray(first.achievements));
    assert.ok(Array.isArray(first.technologies));
  });

  await t.test('GET /api/v1/experience/:slugOrId returns specific experience detail', async () => {
    const res = await fetch(`${testServer.url}/api/v1/experience/technical-lead-student-community`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.company_name, 'Student Technical Community & Developer Club');
    assert.strictEqual(body.data.is_current, true);
  });

  await t.test('GET /api/v1/experience/:slugOrId returns 404 for non-existent record', async () => {
    const res = await fetch(`${testServer.url}/api/v1/experience/unknown-experience-id`);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  await t.test('GET /api/v1/admin/experience is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/experience`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/experience is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/experience`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Software Engineer', company_name: 'Acme', start_date: '2024-01-01' }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('DELETE /api/v1/admin/experience/:id is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/experience/exp-1`, {
      method: 'DELETE',
    });
    assert.strictEqual(res.status, 401);
  });
});
