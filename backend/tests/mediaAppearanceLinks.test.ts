import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('MEDIA CENTER, CROP STORAGE, LINKS & APPEARANCE API SUITE', () => {
  let testServer: TestServer;
  let adminToken: string;

  before(async () => {
    testServer = await startTestServer();
    const loginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nagaseshukumarbobbiti@gmail.com', password: '2029' }),
    });
    const loginJson = (await loginRes.json()) as any;
    const otp = emailService.getLastDispatchedOtp()!;
    const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionId: loginJson.data.transactionId, otpCode: otp }),
    });
    const verifyJson = (await verifyRes.json()) as any;
    adminToken = verifyJson.data.sessionToken;
  });

  after(async () => {
    await testServer.close();
  });

  test('Media Center dashboard & categories require admin auth and return structured data', async () => {
    const unauth = await fetch(`${testServer.url}/api/v1/media-center/dashboard`);
    assert.equal(unauth.status, 401);

    const [dashRes, catRes] = await Promise.all([
      fetch(`${testServer.url}/api/v1/media-center/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
      fetch(`${testServer.url}/api/v1/media-center/categories`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      }),
    ]);
    assert.equal(dashRes.status, 200);
    assert.equal(catRes.status, 200);
    const cats = (await catRes.json()) as any;
    assert.ok(cats.data.length >= 10);
    assert.ok(cats.data.some((c: any) => c.categoryName === 'Hero Images'));
  });

  test('Upload cropped image preserves original separately and serves persistent HTTP image binary', async () => {
    const samplePng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const cropRes = await fetch(`${testServer.url}/api/v1/media-center/upload-cropped`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'hero-banner.png',
        originalFileName: 'hero-raw.png',
        originalFileData: samplePng,
        originalMimeType: 'image/png',
        croppedDataUrl: samplePng,
        mimeType: 'image/png',
        width: 1280,
        height: 720,
        category: 'Hero Images',
        cropMetadata: { preset: '16:9', rotation: 90, flipH: true, zoom: 1.5 },
      }),
    });
    assert.equal(cropRes.status, 201);
    const body = (await cropRes.json()) as any;
    assert.ok(body.data.originalAssetId);
    assert.ok(body.data.originalPublicUrl.startsWith('/api/v1/media/'));
    assert.ok(body.data.asset.publicUrl.startsWith('/api/v1/media/'));
    assert.notEqual(body.data.originalPublicUrl, body.data.asset.publicUrl);

    // Fetch persistent binary URL (must return real PNG bytes, never blob or JSON)
    const binRes = await fetch(`${testServer.url}${body.data.asset.publicUrl}`);
    assert.equal(binRes.status, 200);
    assert.equal(binRes.headers.get('content-type'), 'image/png');
  });

  test('Rejects temporary blob: URLs and executable uploads on Media Center', async () => {
    const blobRes = await fetch(`${testServer.url}/api/v1/media-center/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'avatar.png',
        fileData: 'blob:http://localhost:5173/1234',
        mimeType: 'image/png',
      }),
    });
    assert.equal(blobRes.status, 400);

    const exeRes = await fetch(`${testServer.url}/api/v1/media-center/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'payload.exe',
        fileData: 'data:application/octet-stream;base64,TVqQAA==',
        mimeType: 'application/octet-stream',
      }),
    });
    assert.equal(exeRes.status, 400);
  });

  test('Links Manager supports draft isolation, URL validation, publish, and toggle visibility', async () => {
    const badRes = await fetch(`${testServer.url}/api/v1/social-links`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        platform: 'Bad',
        url: 'javascript:alert(1)',
      }),
    });
    assert.equal(badRes.status, 400);

    const addRes = await fetch(`${testServer.url}/api/v1/social-links`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        platform: 'LeetCode',
        title: 'LeetCode Contest Profile',
        url: 'https://leetcode.com/u/seshu',
        categorySlug: 'coding-profiles',
        displayLocations: ['hero', 'footer'],
        isDraft: true,
        isVisible: true,
      }),
    });
    assert.equal(addRes.status, 201);
    const created = (await addRes.json()) as any;
    assert.equal(created.data.platform, 'LeetCode');

    // Draft must NOT be exposed publicly until publish!
    const pubBefore = (await (await fetch(`${testServer.url}/api/v1/social-links`)).json()) as any;
    assert.equal(pubBefore.data.some((l: any) => l.id === created.data.id), false);

    // Publish all drafts
    const pubRes = await fetch(`${testServer.url}/api/v1/social-links/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(pubRes.status, 200);

    const pubAfter = (await (await fetch(`${testServer.url}/api/v1/social-links`)).json()) as any;
    assert.equal(pubAfter.data.some((l: any) => l.id === created.data.id), true);

    // Disable visibility removes it immediately
    await fetch(`${testServer.url}/api/v1/social-links/${created.data.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ isVisible: false }),
    });
    const pubDisabled = (await (await fetch(`${testServer.url}/api/v1/social-links`)).json()) as any;
    assert.equal(pubDisabled.data.some((l: any) => l.id === created.data.id), false);
  });

  test('Color & Typography endpoints validate inputs and enforce admin auth', async () => {
    const unauthColor = await fetch(`${testServer.url}/api/v1/appearance/colors`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ colors: { primary: '#123456' } }),
    });
    assert.equal(unauthColor.status, 401);

    const invalidHex = await fetch(`${testServer.url}/api/v1/appearance/colors`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ colors: { primary: '#ZZZZZZ' } }),
    });
    assert.equal(invalidHex.status, 400);
  });
});
