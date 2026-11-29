import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('COMPLETE FILE AND DOCUMENT MANAGEMENT API TEST SUITE', () => {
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
    if (testServer) {
      await testServer.close();
    }
  });

  // 1. PUBLIC API & PRIVACY GUARD TESTS
  describe('1. Public Access & Privacy Guards', () => {
    test('GET /api/v1/documents returns only published, public documents', async () => {
      const res = await fetch(`${testServer.url}/api/v1/documents`);
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data));
      assert.ok(body.data.length >= 3);

      body.data.forEach((doc: any) => {
        assert.strictEqual(doc.status, 'published');
        assert.strictEqual(doc.visibility, 'public');
      });
    });

    test('GET /api/v1/documents/:id returns 403 for private document (doc-6)', async () => {
      const res = await fetch(`${testServer.url}/api/v1/documents/doc-6`);
      assert.strictEqual(res.status, 403);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, false);
    });

    test('GET /api/v1/documents/:id returns 404 for non-existent document', async () => {
      const res = await fetch(`${testServer.url}/api/v1/documents/non-existent-uuid`);
      assert.strictEqual(res.status, 404);
    });
  });

  // 2. AUTHENTICATION & ROUTE GUARDS
  describe('2. Authentication & Admin Security Guards', () => {
    test('Unauthenticated calls to /api/v1/admin/documents return 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents`);
      assert.strictEqual(res.status, 401);
    });

    test('Unauthenticated calls to /api/v1/admin/documents/upload return 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: 'test.pdf', fileData: 'data:application/pdf;base64,JVBERi0=' }),
      });
      assert.strictEqual(res.status, 401);
    });

    test('Authenticated admin gets all documents including private documents and analytics', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(Array.isArray(body.data.documents));
      assert.ok(body.data.stats);
      assert.ok(body.data.stats.total >= 5);
      assert.ok(body.data.stats.privateCount >= 1);
    });
  });

  // 3. FILE VALIDATION & SECURITY REJECTIONS
  describe('3. File Validation, Extension & Security Restrictions', () => {
    test('Rejects dangerous executable .exe upload with 400 UNSAFE_FILE', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileName: 'malicious_payload.exe',
          fileData: 'data:application/octet-stream;base64,TVqQAAMAAAAEAAAA//8AALgAAAAAAAAA',
          mimeType: 'application/octet-stream',
        }),
      });
      assert.strictEqual(res.status, 400);
      const body = (await res.json()) as any;
      assert.strictEqual(body.error?.code, 'UNSAFE_FILE');
    });

    test('Rejects executable shell script .sh upload with 400 UNSAFE_FILE', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileName: 'deploy_script.sh',
          fileData: 'data:text/x-sh;base64,IyEvYmluL3NoCmVjaG8gImhpIg==',
          mimeType: 'text/x-sh',
        }),
      });
      assert.strictEqual(res.status, 400);
    });

    test('Rejects script .js file upload with 400 UNSAFE_FILE', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileName: 'inject.js',
          fileData: 'data:application/javascript;base64,YWxlcnQoMSk=',
          mimeType: 'application/javascript',
        }),
      });
      assert.strictEqual(res.status, 400);
    });

    test('Accepts valid PDF document upload', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileName: 'Technical_Whitepaper_v1.pdf',
          fileData: 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoKPDwKL0tpZHMgWzMgMCBSXQo=',
          mimeType: 'application/pdf',
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.fileType, 'pdf');
      assert.strictEqual(body.data.fileExtension, 'pdf');
    });

    test('Accepts valid PNG image upload', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileName: 'certificate_badge.png',
          fileData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          mimeType: 'image/png',
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.fileType, 'image');
    });
  });

  // 4. MULTI-UPLOAD BATCH
  describe('4. Multi-File Batch Ingestion', () => {
    test('POST /api/v1/admin/documents/multi-upload ingests multiple safe files', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/multi-upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          category_name: 'Workshop Documents',
          files: [
            {
              fileName: 'AI_Workshop_Syllabus.pdf',
              fileData: 'data:application/pdf;base64,JVBERi0=',
              mimeType: 'application/pdf',
              tags: ['AI', 'Workshop'],
            },
            {
              fileName: 'Attendance_Sheet.xlsx',
              fileData: 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,UEsDBBQAAAAIA=',
              mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              tags: ['Attendance'],
            },
          ],
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.uploaded.length, 2);
    });
  });

  // 5. ACADEMIC & CERTIFICATE DEFAULTS
  describe('5. Academic Documents & Certification Integrity', () => {
    test('Academic documents default to private visibility', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Semester 3 Official Academic Transcript',
          category_name: 'Academic Documents',
          file_url: 'data:application/pdf;base64,JVBERi0=',
          file_name: 'Semester_3_Transcript.pdf',
          file_type: 'pdf',
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.visibility, 'private', 'Academic documents must default to private');
    });

    test('Certificate upload links with certification relationship', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Deep Learning Specialization Verified Certificate',
          category_name: 'Certificates',
          file_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
          file_name: 'Deep_Learning_Certificate.png',
          file_type: 'image',
          related_section: 'certifications',
          related_certification_id: 'cert-1',
          visibility: 'public',
        }),
      });
      assert.strictEqual(res.status, 201);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.related_certification_id, 'cert-1');
      assert.strictEqual(body.data.visibility, 'public');
    });
  });

  // 6. FILE REPLACEMENT & VERSION RESTORATION
  describe('6. File Replacement & Historical Versioning', () => {
    let testDocId: string;

    before(async () => {
      const createRes = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Versioned Architectural Blueprint',
          category_name: 'Technical Documents',
          file_url: '/assets/blueprint_v1.pdf',
          file_name: 'blueprint_v1.pdf',
          file_type: 'pdf',
          file_size_bytes: 102400,
        }),
      });
      const createJson = (await createRes.json()) as any;
      testDocId = createJson.data.id;
    });

    test('POST /api/v1/admin/documents/:id/replace-file preserves previous version snapshot', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/${testDocId}/replace-file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          fileUrl: '/assets/blueprint_v2.pdf',
          fileName: 'blueprint_v2.pdf',
          fileSizeBytes: 204800,
          note: 'Upgraded to revision 2',
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.file_url, '/assets/blueprint_v2.pdf');
      assert.strictEqual(body.data.file_versions.length, 1);
      assert.strictEqual(body.data.file_versions[0].file_url, '/assets/blueprint_v1.pdf');
      assert.strictEqual(body.data.file_versions[0].version, 1);
    });

    test('POST /api/v1/admin/documents/:id/restore-version rolls back to snapshot', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/${testDocId}/restore-version`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({ versionNumber: 1 }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.file_url, '/assets/blueprint_v1.pdf');
    });
  });

  // 7. IMAGE CROP & ORIGINAL RESTORATION
  describe('7. Image Cropper Studio Integration', () => {
    let imgDocId: string;

    before(async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Croppable Project Banner',
          category_name: 'Project Documentation',
          file_url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
          file_name: 'project_banner_uncropped.png',
          file_type: 'image',
          file_extension: 'png',
        }),
      });
      const json = (await res.json()) as any;
      imgDocId = json.data.id;
    });

    test('POST /api/v1/admin/documents/:id/crop-image updates active asset and preserves original', async () => {
      const croppedBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/${imgDocId}/crop-image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          croppedDataUrl: croppedBase64,
          dimensions: { width: 800, height: 600 },
          cropPreset: '4:3',
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.file_url, croppedBase64);
      assert.ok(body.data.original_file_url);
      assert.notStrictEqual(body.data.file_url, body.data.original_file_url);
    });

    test('POST /api/v1/admin/documents/:id/restore-original restores uncropped image', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/${imgDocId}/restore-original`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
        },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.file_url, body.data.original_file_url);
    });
  });

  // 8. DEPENDENCY CHECKS & DELETION SAFETY
  describe('8. Dependency Check & Deletion Prevention', () => {
    test('GET /api/v1/admin/documents/:id/dependencies returns active references for doc-1', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/doc-1/dependencies`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.strictEqual(body.data.isReferenced, true);
      assert.ok(body.data.dependencies.length >= 1);
    });

    test('DELETE /api/v1/admin/documents/doc-1 fails with 409 DEPENDENCY_CONFLICT without force', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/doc-1`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 409);
      const body = (await res.json()) as any;
      assert.strictEqual(body.error?.code, 'DEPENDENCY_CONFLICT');
    });

    test('DELETE on unreferenced document succeeds with 200', async () => {
      // Create temporary unreferenced doc
      const createRes = await fetch(`${testServer.url}/api/v1/admin/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          title: 'Disposable Temporary File',
          file_url: 'data:text/plain;base64,dGVzdA==',
          file_name: 'disposable.txt',
          file_type: 'text',
        }),
      });
      const createJson = (await createRes.json()) as any;
      const disposableId = createJson.data.id;

      const delRes = await fetch(`${testServer.url}/api/v1/admin/documents/${disposableId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(delRes.status, 200);
    });
  });

  // 9. BULK OPERATIONS
  describe('9. Bulk Operations (Archive, Unarchive, Visibility, Delete)', () => {
    test('POST /api/v1/admin/documents/bulk archives selected documents', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          ids: ['doc-5'],
          action: 'archive',
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.affectedCount, 1);
    });

    test('POST /api/v1/admin/documents/bulk unarchives selected documents', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSessionToken}`,
        },
        body: JSON.stringify({
          ids: ['doc-5'],
          action: 'unarchive',
        }),
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.data.affectedCount, 1);
    });
  });

  // 10. AUTHORIZED PREVIEW URL
  describe('10. Authorized Preview Tokens for Private Files', () => {
    test('GET /api/v1/admin/documents/doc-6/preview-url returns authorized preview token', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/documents/doc-6/preview-url`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });
      assert.strictEqual(res.status, 200);
      const body = (await res.json()) as any;
      assert.strictEqual(body.success, true);
      assert.ok(body.data.previewUrl);
      assert.ok(body.data.authorizedToken);
      assert.strictEqual(body.data.isPrivate, true);
    });
  });
});
