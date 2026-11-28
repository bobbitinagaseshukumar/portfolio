import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('Skills Management & Category System API Tests', () => {
  let testServer: TestServer;
  let adminSessionToken: string;
  const AUTHORIZED_EMAIL = 'nagaseshukumarbobbiti@gmail.com';
  const VALID_PASSWORD = '2029';

  before(async () => {
    testServer = await startTestServer();

    // Authenticate and acquire admin session token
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

  describe('Public Skills Endpoints', () => {
    test('GET /api/v1/skills returns confirmed initial skills without fabricated proficiencies', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 10);

      // Verify presence of confirmed skills
      const skillNames = json.data.map((s: any) => s.name);
      assert.ok(skillNames.includes('Python'));
      assert.ok(skillNames.includes('Java'));
      assert.ok(skillNames.includes('React'));
      assert.ok(skillNames.includes('Node.js'));
      assert.ok(skillNames.includes('SQL'));
      assert.ok(skillNames.includes('Git'));
      assert.ok(skillNames.includes('GitHub'));

      // Check privacy rule: showProficiency is false by default so proficiency is hidden from public
      const pythonSkill = json.data.find((s: any) => s.name === 'Python');
      assert.equal(pythonSkill.showProficiency, false);
      assert.equal(pythonSkill.proficiencyLevel, undefined);
    });

    test('GET /api/v1/skills/categories returns visible skill categories', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/categories`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 5);

      const catNames = json.data.map((c: any) => c.name);
      assert.ok(catNames.includes('Programming Languages'));
      assert.ok(catNames.includes('Frontend Development'));
      assert.ok(catNames.includes('Backend Development'));
      assert.ok(catNames.includes('Databases'));
      assert.ok(catNames.includes('Developer Tools'));
    });

    test('GET /api/v1/skills/:id returns single skill record', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/skill-python`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.name, 'Python');
    });

    test('GET /api/v1/skills/:id returns 404 for unknown skill', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/unknown-skill-xyz`);
      assert.equal(res.status, 404);
    });
  });

  describe('Authorization Guards', () => {
    test('GET /api/v1/skills/admin/all rejects unauthenticated request with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/admin/all`);
      assert.equal(res.status, 401);
    });

    test('POST /api/v1/skills rejects unauthenticated request with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test' }),
      });
      assert.equal(res.status, 401);
    });

    test('DELETE /api/v1/skills/:id rejects unauthenticated request with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/skill-python`, {
        method: 'DELETE',
      });
      assert.equal(res.status, 401);
    });

    test('POST /api/v1/skills/categories rejects unauthenticated request with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test Category' }),
      });
      assert.equal(res.status, 401);
    });
  });

  describe('Administrative Skills CRUD & Lifecycle', () => {
    let createdSkillId: string;

    test('GET /api/v1/skills/admin/all returns full catalog for admin', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/admin/all`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.length >= 10);
      assert.ok(json.data[0].proficiencyLevel !== undefined);
    });

    test('POST /api/v1/skills rejects incomplete payload with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ name: 'Only Name Without Category' }),
      });
      assert.equal(res.status, 400);
    });

    test('POST /api/v1/skills creates new technology skill', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          name: 'TypeScript',
          categoryId: 'cat-programming',
          iconKey: 'code',
          description: 'Type safety, interfaces, generics, and strict compile-time checks.',
          proficiencyLevel: 'advanced',
          isFeatured: true,
          isPublished: true,
          isDraft: false,
        }),
      });
      assert.equal(res.status, 201);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.id);
      assert.equal(json.data.name, 'TypeScript');
      createdSkillId = json.data.id;
    });

    test('PUT /api/v1/skills/:id updates skill properties', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          showProficiency: true,
          experienceDuration: '1+ years',
        }),
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.data.showProficiency, true);
      assert.equal(json.data.experienceDuration, '1+ years');
    });

    test('POST /api/v1/skills/:id/unpublish and /publish toggles visibility', async () => {
      // Unpublish
      const unpubRes = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}/unpublish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(unpubRes.status, 200);
      const unpubJson = (await unpubRes.json()) as any;
      assert.equal(unpubJson.data.isPublished, false);

      // Publish
      const pubRes = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(pubRes.status, 200);
      const pubJson = (await pubRes.json()) as any;
      assert.equal(pubJson.data.isPublished, true);
    });

    test('POST /api/v1/skills/:id/archive and /restore manages lifecycle', async () => {
      // Archive
      const arcRes = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}/archive`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(arcRes.status, 200);
      const arcJson = (await arcRes.json()) as any;
      assert.equal(arcJson.data.isArchived, true);

      // Restore
      const resRes = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(resRes.status, 200);
      const resJson = (await resRes.json()) as any;
      assert.equal(resJson.data.isArchived, false);
    });

    test('PUT /api/v1/skills/reorder updates display sequence', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          orderList: [
            { id: createdSkillId, displayOrder: 1 },
            { id: 'skill-python', displayOrder: 2 },
          ],
        }),
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
    });

    test('DELETE /api/v1/skills/:id removes skill', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/${createdSkillId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.data.id, createdSkillId);
    });
  });

  describe('Skill Categories Management', () => {
    let createdCatId: string;

    test('POST /api/v1/skills/categories creates new category', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          name: 'Cloud & Infrastructure',
          description: 'Cloud hosting, containerization, and serverless compute.',
          iconKey: 'server',
        }),
      });
      assert.equal(res.status, 201);

      const json = (await res.json()) as any;
      assert.ok(json.data.id);
      assert.equal(json.data.name, 'Cloud & Infrastructure');
      createdCatId = json.data.id;
    });

    test('PUT /api/v1/skills/categories/:id updates category', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/categories/${createdCatId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          description: 'Updated cloud infrastructure description.',
        }),
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.data.description, 'Updated cloud infrastructure description.');
    });

    test('DELETE /api/v1/skills/categories/:id safely removes category with skill reallocation', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/categories/${createdCatId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ reassignToCategoryId: 'cat-other' }),
      });
      assert.equal(res.status, 200);
    });
  });

  describe('Project Association & Icon Uploads', () => {
    test('POST /api/v1/skills/:id/projects associates project with skill', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/skill-python/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          projectId: 'proj-ml-agent',
          projectTitle: 'Neural Decision & Reasoning Engine',
        }),
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.some((p: any) => p.id === 'proj-ml-agent'));
    });

    test('DELETE /api/v1/skills/:id/projects/:projectId unlinks project', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/skills/skill-python/projects/proj-ml-agent`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.equal(res.status, 200);
    });

    test('POST /api/v1/skills/upload-icon rejects non-image MIME types with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/upload-icon`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileData: 'data:text/plain;base64,SGVsbG8=',
          fileName: 'note.txt',
          mimeType: 'text/plain',
        }),
      });
      assert.equal(res.status, 400);
    });

    test('POST /api/v1/skills/upload-icon processes valid SVG icon', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/upload-icon`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileData:
            'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+PC9zdmc+',
          fileName: 'custom-tech.svg',
          mimeType: 'image/svg+xml',
        }),
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.ok(json.data.url);
    });

    test('POST /api/v1/skills/restore-default resets catalog to confirmed baseline skills', async () => {
      const res = await fetch(`${testServer.url}/api/v1/skills/restore-default`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.ok(json.data.skills.length >= 10);
    });
  });
});
