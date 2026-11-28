import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';

describe('CORS & Security Headers Tests', () => {
  let testServer: TestServer;

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  test('OPTIONS preflight request returns 204 with allowed methods', async () => {
    const res = await fetch(`${testServer.url}/api/v1/profile`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:3000',
        'Access-Control-Request-Method': 'PUT',
      },
    });

    assert.ok(res.status === 204 || res.status === 200);
    assert.ok(res.headers.get('access-control-allow-methods'));
  });

  test('Responses include X-Request-Id header', async () => {
    const res = await fetch(`${testServer.url}/api/v1/health`);
    assert.ok(res.headers.get('x-request-id'));
  });

  test('Responses include secure Helmet headers', async () => {
    const res = await fetch(`${testServer.url}/api/v1/health`);
    assert.ok(res.headers.get('x-content-type-options'));
  });
});
