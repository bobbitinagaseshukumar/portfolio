import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('Profile Management & Social Links API Tests', () => {
  let testServer: TestServer;
  let adminSessionToken: string;
  const AUTHORIZED_EMAIL = 'nagaseshukumarbobbiti@gmail.com';
  const VALID_PASSWORD = '2029';

  before(async () => {
    testServer = await startTestServer();

    // Authenticate and acquire admin session token for testing protected endpoints
    const loginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: AUTHORIZED_EMAIL,
        password: VALID_PASSWORD,
      }),
    });
    const loginJson = (await loginRes.json()) as any;
    const { transactionId } = loginJson.data;
    const otp = emailService.getLastDispatchedOtp()!;

    const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionId, otpCode: otp }),
    });
    const verifyJson = (await verifyRes.json()) as any;
    adminSessionToken = verifyJson.data.sessionToken;
  });

  after(async () => {
    await testServer.close();
  });

  describe('Public Profile Endpoints', () => {
    test('GET /api/v1/profile returns published student profile', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.name, 'Naga Seshu Kumar');
      assert.equal(json.data.cgpa, '9.2');
      assert.equal(json.data.graduationYear, '2029');
      assert.ok(json.data.college.includes('Vignan Lara'));
      assert.ok(json.data.aboutHeading);
      assert.ok(Array.isArray(json.data.interests));
    });

    test('GET /api/v1/social-links returns visible social links', async () => {
      const res = await fetch(`${testServer.url}/api/v1/social-links`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.some((s: any) => s.platform === 'GitHub'));
    });
  });

  describe('Protected Admin Profile Endpoints', () => {
    test('GET /api/v1/profile/admin rejects unauthenticated requests with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/admin`);
      assert.equal(res.status, 401);
    });

    test('GET /api/v1/profile/admin returns full admin profile with version metadata', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/admin`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.name, 'Naga Seshu Kumar');
      assert.ok(typeof json.data.version === 'number');
      assert.ok(typeof json.data.isPublished === 'boolean');
    });

    test('PUT /api/v1/profile saves draft modifications', async () => {
      const updatePayload = {
        tagline: 'Updated Tagline for Automated Testing Suite',
        availabilityStatus: 'Actively Interviewing',
        isDraft: true,
      };

      const res = await fetch(`${testServer.url}/api/v1/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify(updatePayload),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.tagline, updatePayload.tagline);
      assert.equal(json.data.availabilityStatus, updatePayload.availabilityStatus);
      assert.equal(json.data.isDraft, true);
    });

    test('POST /api/v1/profile/publish promotes draft to published version', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/publish`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
        },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.isPublished, true);
      assert.equal(json.data.isDraft, false);
      assert.ok(json.data.version >= 2);
    });

    test('POST /api/v1/profile/upload rejects invalid file format with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          imageType: 'avatar',
          fileName: 'malicious.exe',
          fileData: 'data:application/octet-stream;base64,AAAA',
          mimeType: 'application/octet-stream',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'INVALID_FILE_TYPE');
    });

    test('POST /api/v1/profile/upload processes valid image upload', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          imageType: 'avatar',
          fileName: 'avatar-test.png',
          fileData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          mimeType: 'image/png',
          sizeBytes: 1024,
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.url);
      assert.equal(json.data.imageType, 'avatar');
    });

    test('POST /api/v1/profile/restore-default resets to baseline student credentials', async () => {
      const res = await fetch(`${testServer.url}/api/v1/profile/restore-default`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.cgpa, '9.2');
      assert.equal(json.data.graduationYear, '2029');
    });
  });

  describe('Social Links CRUD Operations', () => {
    let createdLinkId: string;

    test('POST /api/v1/social-links rejects invalid URL with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/social-links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          platform: 'InvalidLink',
          url: 'not-a-valid-url',
        }),
      });

      assert.equal(res.status, 400);
    });

    test('POST /api/v1/social-links creates new social link', async () => {
      const res = await fetch(`${testServer.url}/api/v1/social-links`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          platform: 'LeetCode Custom',
          url: 'https://leetcode.com/u/seshukumar',
          iconKey: 'code',
          displayOrder: 5,
          isVisible: true,
        }),
      });

      assert.equal(res.status, 201);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.platform, 'LeetCode Custom');
      createdLinkId = json.data.id;
    });

    test('PUT /api/v1/social-links/:id updates social link', async () => {
      const res = await fetch(`${testServer.url}/api/v1/social-links/${createdLinkId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          platform: 'LeetCode Master',
          isVisible: false,
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.platform, 'LeetCode Master');
      assert.equal(json.data.isVisible, false);
    });

    test('DELETE /api/v1/social-links/:id removes link', async () => {
      const res = await fetch(`${testServer.url}/api/v1/social-links/${createdLinkId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
    });
  });
});
