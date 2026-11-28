import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('Education Management & Academic Credentials API Tests', () => {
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

  describe('Public Education Endpoints', () => {
    test('GET /api/v1/education returns published academic records with verified baseline', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 1);

      const primary = json.data[0];
      assert.ok(primary.institution.includes('Vignan Lara'));
      assert.equal(primary.degree, 'B.Tech');
      assert.ok(primary.fieldOfStudy.includes('Machine Learning'));
      assert.equal(primary.gradeScore, '9.2');
      assert.equal(primary.isPublished, true);
      assert.ok(Array.isArray(primary.relevantSubjects));
      assert.ok(Array.isArray(primary.achievements));

      // Security check: public listing must omit private documents
      assert.equal(primary.documents?.length || 0, 0);
    });

    test('GET /api/v1/education/:id returns single published record', async () => {
      const listRes = await fetch(`${testServer.url}/api/v1/education`);
      const listJson = (await listRes.json()) as any;
      const targetId = listJson.data[0].id;

      const res = await fetch(`${testServer.url}/api/v1/education/${targetId}`);
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.id, targetId);
    });

    test('GET /api/v1/education/:id returns 404 on invalid identifier', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/non-existent-edu-id`);
      assert.equal(res.status, 404);
    });
  });

  describe('Authorization Protection Guards', () => {
    test('GET /api/v1/education/admin/all rejects unauthenticated requests with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/admin/all`);
      assert.equal(res.status, 401);
    });

    test('POST /api/v1/education rejects unauthenticated requests with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ institution: 'Test' }),
      });
      assert.equal(res.status, 401);
    });

    test('DELETE /api/v1/education/:id rejects unauthenticated requests with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/edu-vignan-lara-csm`, {
        method: 'DELETE',
      });
      assert.equal(res.status, 401);
    });
  });

  describe('Administrative Education CRUD Operations', () => {
    let createdRecordId: string;

    test('GET /api/v1/education/admin/all returns all records with documents for admin', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/admin/all`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      // Admin receives documents
      assert.ok(json.data[0].documents !== undefined);
    });

    test('POST /api/v1/education rejects incomplete payload with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ institution: 'Only Institution' }),
      });
      assert.equal(res.status, 400);
    });

    test('POST /api/v1/education creates new educational qualification', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          institution: 'State Board of Intermediate Education',
          degree: 'Intermediate (+2)',
          fieldOfStudy: 'MPC (Mathematics, Physics, Chemistry)',
          educationLevel: 'high_school',
          startDate: '2023-06-01',
          endDate: '2025-05-30',
          isCurrent: false,
          gradeScore: '98.5%',
          gradingSystem: 'Percentage',
          location: 'Andhra Pradesh, India',
          description: 'Higher secondary coursework with emphasis on calculus and physics foundations.',
          relevantSubjects: ['Calculus', 'Physics', 'Organic & Physical Chemistry'],
          isPublished: true,
          isDraft: false,
        }),
      });
      assert.equal(res.status, 201);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.id);
      assert.equal(json.data.degree, 'Intermediate (+2)');
      createdRecordId = json.data.id;
    });

    test('PUT /api/v1/education/:id updates qualification details', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          gradeScore: '98.8%',
          description: 'Updated academic excellence overview.',
        }),
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.data.gradeScore, '98.8%');
      assert.equal(json.data.description, 'Updated academic excellence overview.');
    });

    test('POST /api/v1/education/:id/unpublish and /publish toggles status', async () => {
      // Unpublish
      const unpubRes = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}/unpublish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(unpubRes.status, 200);
      const unpubJson = (await unpubRes.json()) as any;
      assert.equal(unpubJson.data.isPublished, false);

      // Publish
      const pubRes = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}/publish`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(pubRes.status, 200);
      const pubJson = (await pubRes.json()) as any;
      assert.equal(pubJson.data.isPublished, true);
    });

    test('POST /api/v1/education/:id/archive and /restore manages lifecycle', async () => {
      // Archive
      const arcRes = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}/archive`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(arcRes.status, 200);
      const arcJson = (await arcRes.json()) as any;
      assert.equal(arcJson.data.isArchived, true);

      // Restore
      const resRes = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(resRes.status, 200);
      const resJson = (await resRes.json()) as any;
      assert.equal(resJson.data.isArchived, false);
    });

    test('PUT /api/v1/education/reorder updates display sequence', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          orderList: [
            { id: createdRecordId, displayOrder: 1 },
            { id: 'edu-vignan-lara-csm', displayOrder: 2 },
          ],
        }),
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
    });

    test('DELETE /api/v1/education/:id removes created record', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/${createdRecordId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.data.id, createdRecordId);
    });
  });

  describe('Academic Achievements & Documents Management', () => {
    let achievementId: string;
    let documentId: string;
    const baseEduId = 'edu-vignan-lara-csm';

    test('POST /api/v1/education/:id/achievements adds distinction', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/${baseEduId}/achievements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Algorithmic Coding Challenge — Rank 1',
          description: 'Awarded first place in inter-college competitive programming speed contest.',
          category: 'Hackathon / Contest',
          dateAwarded: '2026-01-10',
          isVisible: true,
        }),
      });
      assert.equal(res.status, 201);

      const json = (await res.json()) as any;
      assert.ok(json.data.id);
      assert.equal(json.data.title, 'Algorithmic Coding Challenge — Rank 1');
      achievementId = json.data.id;
    });

    test('PUT /api/v1/education/:id/achievements/:achId updates distinction', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/education/${baseEduId}/achievements/${achievementId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminSessionToken}`,
          },
          body: JSON.stringify({
            title: 'Algorithmic Coding Challenge — Champion Distinction',
          }),
        }
      );
      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.data.title, 'Algorithmic Coding Challenge — Champion Distinction');
    });

    test('DELETE /api/v1/education/:id/achievements/:achId removes distinction', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/education/${baseEduId}/achievements/${achievementId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.equal(res.status, 200);
    });

    test('POST /api/v1/education/upload rejects unsupported MIME types with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileData: 'data:application/x-msdownload;base64,TVqQAAMAAAAEAAAA//8AALgAAAAAAAAAQAAa',
          fileName: 'malicious.exe',
          mimeType: 'application/x-msdownload',
        }),
      });
      assert.equal(res.status, 400);
    });

    test('POST /api/v1/education/upload accepts valid PDF certificate', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileData: 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXpr/3/',
          fileName: 'academic_certificate.pdf',
          mimeType: 'application/pdf',
          fileCategory: 'certificate',
        }),
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.url);
      assert.equal(json.data.mimeType, 'application/pdf');
    });

    test('POST /api/v1/education/:id/documents records transcript metadata', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/${baseEduId}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Semester 1 Official Grade Sheet',
          fileUrl: '/documents/sem1_grades.pdf',
          fileType: 'pdf',
          fileSize: 1048576,
          isPrivate: true,
          mimeType: 'application/pdf',
        }),
      });
      assert.equal(res.status, 201);

      const json = (await res.json()) as any;
      assert.ok(json.data.id);
      assert.equal(json.data.title, 'Semester 1 Official Grade Sheet');
      documentId = json.data.id;
    });

    test('DELETE /api/v1/education/:id/documents/:docId removes document record', async () => {
      const res = await fetch(
        `${testServer.url}/api/v1/education/${baseEduId}/documents/${documentId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminSessionToken}` },
        }
      );
      assert.equal(res.status, 200);
    });

    test('POST /api/v1/education/restore-default resets to verified student credentials', async () => {
      const res = await fetch(`${testServer.url}/api/v1/education/restore-default`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.equal(res.status, 200);

      const json = (await res.json()) as any;
      assert.ok(Array.isArray(json.data));
      assert.equal(json.data[0].id, 'edu-vignan-lara-csm');
      assert.equal(json.data[0].gradeScore, '9.2');
    });
  });
});
