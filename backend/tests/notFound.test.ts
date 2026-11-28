import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';

describe('404 & Error Handling Tests', () => {
  let testServer: TestServer;

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  test('GET /api/v1/unknown-endpoint returns 404 with structured error envelope', async () => {
    const res = await fetch(`${testServer.url}/api/v1/unknown-endpoint`);
    assert.equal(res.status, 404);

    const json = (await res.json()) as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'ROUTE_NOT_FOUND');
    assert.ok(json.message.includes('unknown-endpoint'));
  });

  test('POST with invalid JSON syntax returns 400 with INVALID_JSON error code', async () => {
    const res = await fetch(`${testServer.url}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"invalidJson',
    });
    assert.equal(res.status, 400);

    const json = (await res.json()) as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'INVALID_JSON');
  });
});
