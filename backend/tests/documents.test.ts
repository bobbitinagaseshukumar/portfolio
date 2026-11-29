import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, TestServer } from './helpers';

test('DOCUMENTS API TEST SUITE', async (t) => {
  let testServer: TestServer;

  t.before(async () => {
    testServer = await startTestServer();
  });

  t.after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  await t.test('GET /api/v1/documents returns baseline published public documents', async () => {
    const res = await fetch(`${testServer.url}/api/v1/documents`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 3, 'Should have baseline published documents');

    const first = body.data[0];
    assert.ok(first.title);
    assert.ok(first.category_name);
    assert.ok(first.file_name);
    assert.strictEqual(first.status, 'published');
    assert.strictEqual(first.visibility, 'public');
  });

  await t.test('GET /api/v1/documents/:id returns specific document detail', async () => {
    const res = await fetch(`${testServer.url}/api/v1/documents/doc-1`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.id, 'doc-1');
    assert.ok(body.data.title.includes('B.Tech'));
  });

  await t.test('GET /api/v1/documents/:id returns 404 for non-existent document', async () => {
    const res = await fetch(`${testServer.url}/api/v1/documents/non-existent-doc-uuid`);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  await t.test('GET /api/v1/documents/related/:relationType/:relationId filters documents correctly', async () => {
    const res = await fetch(`${testServer.url}/api/v1/documents/related/education/edu-1`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 1);
    assert.strictEqual(body.data[0].related_education_id, 'edu-1');
  });

  await t.test('GET /api/v1/documents/:id/download serves download response', async () => {
    const res = await fetch(`${testServer.url}/api/v1/documents/doc-1/download`, { redirect: 'manual' });
    assert.ok(res.status === 200 || res.status === 302);
  });

  await t.test('GET /api/v1/admin/documents is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/documents`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/documents is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New Test Doc', file_url: '/assets/doc.pdf' }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/documents/upload is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'doc.pdf', fileData: 'data:application/pdf;base64,JVBERi0=' }),
    });
    assert.strictEqual(res.status, 401);
  });
});
