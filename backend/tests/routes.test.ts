import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';

describe('Versioned API Routes Data Tests', () => {
  let testServer: TestServer;

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  test('GET /api/v1/profile returns verified profile data', async () => {
    const res = await fetch(`${testServer.url}/api/v1/profile`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.name, 'Naga Seshu Kumar');
    assert.equal(json.data.cgpa, '9.2');
    assert.equal(json.data.graduationYear, '2029');
    assert.ok(json.data.college.includes('Vignan Lara'));
  });

  test('GET /api/v1/skills returns skills catalog', async () => {
    const res = await fetch(`${testServer.url}/api/v1/skills`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.some((s: any) => s.name === 'Python'));
    assert.ok(json.data.some((s: any) => s.name === 'Three.js / WebGL'));
  });

  test('GET /api/v1/projects returns projects showcase', async () => {
    const res = await fetch(`${testServer.url}/api/v1/projects`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length >= 2);
  });

  test('GET /api/v1/education returns verified academic history', async () => {
    const res = await fetch(`${testServer.url}/api/v1/education`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(json.data[0].score.includes('9.2'));
  });

  test('GET /api/v1/resume returns resume information', async () => {
    const res = await fetch(`${testServer.url}/api/v1/resume`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.fullName, 'Naga Seshu Kumar');
  });

  test('GET /api/v1/social-links returns links', async () => {
    const res = await fetch(`${testServer.url}/api/v1/social-links`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
  });

  test('GET /api/v1/settings returns website config', async () => {
    const res = await fetch(`${testServer.url}/api/v1/settings`);
    assert.equal(res.status, 200);

    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.equal(json.data.theme, 'emerald');
  });
});
