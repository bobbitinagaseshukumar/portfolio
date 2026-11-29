import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, TestServer } from './helpers';

test('CERTIFICATIONS API TEST SUITE', async (t) => {
  let testServer: TestServer;

  t.before(async () => {
    testServer = await startTestServer();
  });

  t.after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  await t.test('GET /api/v1/certifications returns baseline published certifications', async () => {
    const res = await fetch(`${testServer.url}/api/v1/certifications`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 2, 'Should have baseline certifications');

    const first = body.data[0];
    assert.ok(first.title);
    assert.ok(first.issuer_name);
    assert.ok(first.category);
    assert.ok(first.issue_date);
    assert.strictEqual(first.does_not_expire, true);
    assert.ok(Array.isArray(first.related_skills));
  });

  await t.test('GET /api/v1/certifications/:id returns specific certification detail', async () => {
    const res = await fetch(`${testServer.url}/api/v1/certifications/cert-1`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.id, 'cert-1');
    assert.strictEqual(body.data.title, 'Python Programming Foundations & Data Structures');
  });

  await t.test('GET /api/v1/certifications/:id returns 404 for non-existent record', async () => {
    const res = await fetch(`${testServer.url}/api/v1/certifications/unknown-cert-id`);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  await t.test('GET /api/v1/admin/certifications is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/certifications`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/certifications is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/certifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'AWS Cloud Practitioner', issuer_name: 'AWS' }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('DELETE /api/v1/admin/certifications/:id is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/certifications/cert-1`, {
      method: 'DELETE',
    });
    assert.strictEqual(res.status, 401);
  });
});
