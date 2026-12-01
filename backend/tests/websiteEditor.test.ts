import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';
import { __resetEditorMemoryForTest } from '../src/services/websiteEditorService';

describe('VISUAL WEBSITE EDITOR, DRAFT/PUBLISH & ROLLBACK API SUITE', () => {
  let testServer: TestServer;
  let adminToken: string;
  const AUTHORIZED_EMAIL = 'nagaseshukumarbobbiti@gmail.com';
  const VALID_PASSWORD = '2029';

  before(async () => {
    __resetEditorMemoryForTest();
    testServer = await startTestServer();

    const loginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: AUTHORIZED_EMAIL, password: VALID_PASSWORD }),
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
    if (testServer) await testServer.close();
  });

  test('Admin editor routes reject unauthenticated access with 401', async () => {
    const res = await fetch(`${testServer.url}/api/v1/admin/editor/state`);
    assert.equal(res.status, 401);
  });

  test('GET /api/v1/site/published returns ordered canonical sections and design tokens', async () => {
    const res = await fetch(`${testServer.url}/api/v1/site/published`);
    assert.equal(res.status, 200);
    const json = (await res.json()) as any;
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data.sections));
    assert.ok(json.data.sections.length >= 13);
    assert.equal(json.data.sections[0].sectionKey, 'header');
    assert.equal(json.data.sections[1].sectionKey, 'hero');
    assert.equal(json.data.design.canvasBackground, '#FFFFFF');
  });

  test('Save Draft updates admin state while isolating public /api/v1/site/published', async () => {
    const draftRes = await fetch(`${testServer.url}/api/v1/admin/editor/draft`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sections: [
          {
            sectionKey: 'hero',
            content: { heading: 'Draft Headline Before Publish' },
            displayOrder: 1,
            isVisible: true,
          },
          {
            sectionKey: 'achievements',
            isVisible: false,
          },
        ],
        design: { primaryColor: '#6366F1' },
        changeSummary: 'Staged hero draft edit',
      }),
    });
    assert.equal(draftRes.status, 200);
    const draftJson = (await draftRes.json()) as any;
    assert.equal(draftJson.success, true);

    // Verify admin state sees draft
    const stateRes = await fetch(`${testServer.url}/api/v1/admin/editor/state`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const stateJson = (await stateRes.json()) as any;
    const draftHero = stateJson.data.sections.find((s: any) => s.sectionKey === 'hero');
    const draftAch = stateJson.data.sections.find((s: any) => s.sectionKey === 'achievements');
    assert.equal(draftHero.content.heading, 'Draft Headline Before Publish');
    assert.equal(draftAch.isVisible, false);
    assert.equal(stateJson.data.hasUnpublishedChanges, true);

    // Public site MUST remain unchanged until Publish Live
    const pubRes = await fetch(`${testServer.url}/api/v1/site/published`);
    const pubJson = (await pubRes.json()) as any;
    const pubHero = pubJson.data.sections.find((s: any) => s.sectionKey === 'hero');
    const pubAch = pubJson.data.sections.find((s: any) => s.sectionKey === 'achievements');
    assert.notEqual(pubHero.content.heading, 'Draft Headline Before Publish');
    assert.equal(pubAch.isVisible, true);
  });

  test('Validation rejects malformed CTA URL and hiding every section', async () => {
    const badUrlRes = await fetch(`${testServer.url}/api/v1/admin/editor/draft`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sections: [{ sectionKey: 'header', content: { ctaHref: 'javascript:alert(1)' } }],
      }),
    });
    assert.equal(badUrlRes.status, 400);

    const allHiddenRes = await fetch(`${testServer.url}/api/v1/admin/editor/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sections: [
          { sectionKey: 'hero', isVisible: false },
          { sectionKey: 'about', isVisible: false },
        ],
      }),
    });
    assert.equal(allHiddenRes.status, 400);
  });

  test('Publish Live updates public site, increments version, and Rollback restores baseline', async () => {
    // Publish draft live
    const pubAction = await fetch(`${testServer.url}/api/v1/admin/editor/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sections: [
          {
            sectionKey: 'hero',
            content: { heading: 'Published Executive Headline v2' },
            isVisible: true,
          },
        ],
        changeSummary: 'Live launch v2',
      }),
    });
    assert.equal(pubAction.status, 200);
    const pubActionJson = (await pubAction.json()) as any;
    assert.equal(pubActionJson.data.versionNumber, 2);

    // Confirm public endpoint now reflects v2
    const liveRes = await fetch(`${testServer.url}/api/v1/site/published`);
    const liveJson = (await liveRes.json()) as any;
    const liveHero = liveJson.data.sections.find((s: any) => s.sectionKey === 'hero');
    assert.equal(liveHero.content.heading, 'Published Executive Headline v2');

    // Roll back to version 1 ('ver-1')
    const rbRes = await fetch(`${testServer.url}/api/v1/admin/editor/rollback/ver-1`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(rbRes.status, 200);

    const afterRbRes = await fetch(`${testServer.url}/api/v1/site/published`);
    const afterRbJson = (await afterRbRes.json()) as any;
    const rbHero = afterRbJson.data.sections.find((s: any) => s.sectionKey === 'hero');
    assert.equal(rbHero.content.heading, 'Building digital experiences that feel different.');
  });

  test('Media upload persists asset and serves binary bytes at publicUrl', async () => {
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const upRes = await fetch(`${testServer.url}/api/v1/admin/media/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        fileName: 'hero-preview.png',
        fileData: samplePng,
        mimeType: 'image/png',
        altText: 'Hero artwork',
        width: 1,
        height: 1,
        sectionContext: 'hero',
      }),
    });
    assert.equal(upRes.status, 201);
    const upJson = (await upRes.json()) as any;
    assert.ok(upJson.data.publicUrl.startsWith('/api/v1/media/'));

    const fileRes = await fetch(`${testServer.url}${upJson.data.publicUrl}`);
    assert.equal(fileRes.status, 200);
    assert.equal(fileRes.headers.get('content-type'), 'image/png');
    const buf = await fileRes.arrayBuffer();
    assert.ok(buf.byteLength > 20);
  });
});
