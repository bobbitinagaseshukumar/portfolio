import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';

describe('Request Validation Middleware Tests', () => {
  let testServer: TestServer;

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  test('POST /api/v1/contact with empty body returns 400 validation error', async () => {
    const res = await fetch(`${testServer.url}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);

    const json = (await res.json()) as any;
    assert.equal(json.success, false);
    assert.equal(json.error.code, 'VALIDATION_ERROR');
    assert.ok(json.error.details.name);
    assert.ok(json.error.details.email);
    assert.ok(json.error.details.message);
  });

  test('POST /api/v1/contact with invalid email format fails validation', async () => {
    const res = await fetch(`${testServer.url}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Seshu',
        email: 'not-an-email',
        message: 'Hello developer!',
      }),
    });
    assert.equal(res.status, 400);

    const json = (await res.json()) as any;
    assert.equal(json.success, false);
    assert.ok(json.error.details.email[0].includes('valid email'));
  });

  test('POST /api/v1/contact with valid payload returns 201 created', async () => {
    const res = await fetch(`${testServer.url}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'John Recruiter',
        email: 'john@techcorp.com',
        message: 'Hi Seshu, we are impressed by your 3D portfolio!',
      }),
    });
    assert.equal(res.status, 201);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.name, 'John Recruiter');
    assert.equal(json.data.email, 'john@techcorp.com');
  });
});
