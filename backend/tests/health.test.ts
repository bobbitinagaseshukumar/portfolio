import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';

describe('Health Check API Tests', () => {
  let testServer: TestServer;

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  test('GET /api/v1/health returns 200 with standard health payload', async () => {
    const res = await fetch(`${testServer.url}/api/v1/health`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.apiStatus, 'healthy');
    assert.equal(json.data.serverStatus, 'running');
    assert.equal(json.data.apiVersion, 'v1');
    assert.ok(json.timestamp);
  });

  test('GET /api/health (backward-compatible alias) returns 200', async () => {
    const res = await fetch(`${testServer.url}/api/health`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.apiStatus, 'healthy');
  });

  test('GET /health (root cloud probe) returns 200 ok', async () => {
    const res = await fetch(`${testServer.url}/health`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.status, 'ok');
  });
});
