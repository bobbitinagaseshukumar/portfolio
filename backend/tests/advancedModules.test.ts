import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';
import { __resetEditorMemoryForTest } from '../src/services/websiteEditorService';
import { calculateSubjectTotals, calculateSemesterSummaryFromSubjects } from '../src/controllers/educationController';

describe('ADVANCED PROJECTS, EDUCATION MARKS, CERTIFICATES, VISIBILITY & ANALYTICS SUITE', () => {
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

  test('calculates subject totals and semester aggregates accurately with strict bounds', () => {
    const sub1 = calculateSubjectTotals({ internalMarks: 22, externalMarks: 68, maxMarks: 100 });
    assert.strictEqual(sub1.obtainedMarks, 90);

    const sub2 = calculateSubjectTotals({ internalMarks: 30, externalMarks: 80, maxMarks: 100 });
    assert.strictEqual(sub2.obtainedMarks, 100);

    const summary = calculateSemesterSummaryFromSubjects([
      { ...sub1, id: '1', semesterId: 's', educationId: 'e', subjectName: 'DSA', status: 'Pass', displayOrder: 1 },
      { ...sub2, id: '2', semesterId: 's', educationId: 'e', subjectName: 'DBMS', status: 'Pass', displayOrder: 2 },
    ]);
    assert.strictEqual(summary.totalSubjects, 2);
    assert.strictEqual(summary.maximumMarks, 200);
    assert.strictEqual(summary.obtainedMarks, 190);
    assert.strictEqual(summary.percentage, 95);
  });

  test('projects placement filter isolates homepage vs dedicated projects page', async () => {
    const resCreate = await fetch(`${testServer.url}/api/v1/admin/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Homepage Hidden Only Projects Page',
        description: 'Visible only on /projects route',
        status: 'published',
        show_on_homepage: false,
        show_on_projects_page: true,
      }),
    });
    assert.strictEqual(resCreate.status, 201);
    const createdJson = (await resCreate.json()) as any;
    const createdId = createdJson.data.id;

    const homepageRes = await fetch(`${testServer.url}/api/v1/projects?placement=homepage`);
    const homepageJson = (await homepageRes.json()) as any;
    assert.strictEqual(homepageJson.data.some((p: any) => p.id === createdId), false);

    const projectsPageRes = await fetch(`${testServer.url}/api/v1/projects?placement=projects`);
    const projectsPageJson = (await projectsPageRes.json()) as any;
    assert.strictEqual(projectsPageJson.data.some((p: any) => p.id === createdId), true);

    await fetch(`${testServer.url}/api/v1/admin/projects/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  });

  test('project videos, documents, links, and private project ideas enforce auth & persist', async () => {
    const vidRes = await fetch(`${testServer.url}/api/v1/admin/projects/proj-hulk-3d/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Shader Breakdown',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        source_type: 'youtube',
        is_featured: true,
      }),
    });
    assert.strictEqual(vidRes.status, 201);

    const docRes = await fetch(`${testServer.url}/api/v1/admin/projects/proj-hulk-3d/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Private Architecture PDF',
        file_url: 'https://example.com/private-arch.pdf',
        is_private: true,
      }),
    });
    assert.strictEqual(docRes.status, 201);

    const ideaRes = await fetch(`${testServer.url}/api/v1/admin/project-ideas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'AI Schema Migrator',
        problem_statement: 'Manual migrations are error-prone',
        proposed_solution: 'Static AST diffing + safety guards',
        status: 'planning',
        is_private: true,
      }),
    });
    assert.strictEqual(ideaRes.status, 201);

    const unauthIdeas = await fetch(`${testServer.url}/api/v1/admin/project-ideas`);
    assert.strictEqual(unauthIdeas.status, 401);
  });

  test('homepage visibility controls isolate drafts until Publish Live and restore defaults cleanly', async () => {
    const initState = await fetch(`${testServer.url}/api/v1/admin/visibility/homepage`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(initState.status, 200);

    const draftSave = await fetch(`${testServer.url}/api/v1/admin/visibility/homepage/draft`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        sections: [
          {
            sectionKey: 'hero',
            draftSectionVisible: true,
            elementVisibility: { resumeButton: false },
          },
        ],
      }),
    });
    assert.strictEqual(draftSave.status, 200);

    const pubBefore = await (await fetch(`${testServer.url}/api/v1/site/published`)).json() as any;
    const heroBefore = pubBefore.data.sections.find((s: any) => s.sectionKey === 'hero');
    assert.notStrictEqual(heroBefore?.settings?.elementVisibility?.resumeButton, false);

    const pubAction = await fetch(`${testServer.url}/api/v1/admin/visibility/homepage/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({}),
    });
    assert.strictEqual(pubAction.status, 200);

    const pubAfter = await (await fetch(`${testServer.url}/api/v1/site/published`)).json() as any;
    const heroAfter = pubAfter.data.sections.find((s: any) => s.sectionKey === 'hero');
    assert.strictEqual(heroAfter?.settings?.elementVisibility?.resumeButton, false);

    const restoreRes = await fetch(`${testServer.url}/api/v1/admin/visibility/homepage/restore-defaults`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({}),
    });
    assert.strictEqual(restoreRes.status, 200);

    await fetch(`${testServer.url}/api/v1/admin/visibility/homepage/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({}),
    });
  });

  test('analytics paginated events and live activity endpoints return clean telemetry without PII', async () => {
    await fetch(`${testServer.url}/api/v1/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'sess-e2e',
        visitorId: 'vis-e2e',
        eventType: 'page_view',
        path: '/projects',
        metadata: { password: 'secret-should-be-dropped', view: 'grid' },
      }),
    });

    const evRes = await fetch(`${testServer.url}/api/v1/admin/analytics/events?page=1&limit=10`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(evRes.status, 200);
    const evJson = (await evRes.json()) as any;
    assert.ok(Array.isArray(evJson.data.items));
    assert.strictEqual(evJson.data.items[0].metadata.password, undefined);

    const liveRes = await fetch(`${testServer.url}/api/v1/admin/analytics/live`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(liveRes.status, 200);
    const liveJson = (await liveRes.json()) as any;
    assert.ok(typeof liveJson.data.activeVisitors15m === 'number');
  });
});
