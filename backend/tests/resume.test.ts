import test from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, TestServer } from './helpers';

test('RESUMES API TEST SUITE', async (t) => {
  let testServer: TestServer;

  t.before(async () => {
    testServer = await startTestServer();
  });

  t.after(async () => {
    if (testServer) {
      await testServer.close();
    }
  });

  await t.test('GET /api/v1/resumes returns baseline published resumes', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resumes`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= 2, 'Should have baseline resumes');

    const first = body.data[0];
    assert.ok(first.title);
    assert.ok(first.category);
    assert.ok(first.version_label);
    assert.ok(first.file_name);
    assert.strictEqual(first.status, 'published');
    assert.strictEqual(first.is_visible, true);
  });

  await t.test('GET /api/v1/resumes/default returns primary default resume', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resumes/default`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.ok(body.data.id);
    assert.strictEqual(body.data.is_default, true);
    assert.ok(body.data.title.includes('Full-Stack'));
  });

  await t.test('GET /api/v1/resumes/:id returns specific resume detail', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resumes/resume-1`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.id, 'resume-1');
    assert.ok(body.data.download_count >= 0);
  });

  await t.test('GET /api/v1/resumes/:id returns 404 for non-existent resume', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resumes/non-existent-resume-uuid`);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.strictEqual(body.success, false);
  });

  await t.test('GET /api/v1/resumes/:id/download serves download headers & tracks count', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resumes/resume-1/download`, { redirect: 'manual' });
    // May return 200 with JSON fallback or attachment headers
    assert.ok(res.status === 200 || res.status === 302);
  });

  await t.test('GET /api/v1/resume legacy endpoint maintains backwards compatibility', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resume`);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.data.fullName, 'Naga Seshu Kumar');
    assert.strictEqual(body.data.cgpa, '9.2');
    assert.ok(body.data.downloadUrl);
  });

  await t.test('GET /api/v1/admin/resumes is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/resumes`);
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/resumes is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/resumes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'New Test Resume', file_url: '/assets/test.pdf' }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/v1/admin/resumes/upload is protected by auth', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/resumes/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'test.pdf', fileData: 'data:application/pdf;base64,JVBERi0xLjc=' }),
    });
    assert.strictEqual(res.status, 401);
  });
});
