import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, TestServer } from './helpers';

test('PROJECTS API TEST SUITE', async (t) => {
  let testServer: TestServer;

  t.before(async () => {
    testServer = await startTestServer();
  });

  t.after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  await t.test('GET /api/v1/projects returns published showcase projects with backwards compatibility fields', async () => {
    const res = await fetch(`${testServer.url}/api/v1/projects`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 2, 'Should have baseline projects');

    const first = body.data[0];
    assert.ok(first.title);
    assert.ok(first.description);
    assert.ok(Array.isArray(first.technologies));
    assert.ok(Array.isArray(first.tech), 'tech field must exist for backward compatibility');
    assert.ok(first.category);
  });

  await t.test('GET /api/v1/projects/categories returns category definitions', async () => {
    const res = await fetch(`${testServer.url}/api/v1/projects/categories`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 2);
    assert.ok(body.data.some((c: any) => c.name === 'Creative Engineering'));
  });

  await t.test('GET /api/v1/projects/:slugOrId returns specific project details', async () => {
    const res = await fetch(`${testServer.url}/api/v1/projects/hulk-3d-ground-smash-portfolio`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.title, 'Real-Time 3D Hulk Ground Smash Cinematic Portfolio');
    assert.ok(Array.isArray(body.data.features));
    assert.ok(body.data.features.length > 0);
  });

  await t.test('GET /api/v1/projects/:slugOrId returns 404 for unknown slug', async () => {
    const res = await fetch(`${testServer.url}/api/v1/projects/unknown-non-existent-project`);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  await t.test('GET /api/v1/admin/projects is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/projects`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/projects is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New Test Project', description: 'Test' }),
    });
    assert.strictEqual(res.status, 401);
  });
});
