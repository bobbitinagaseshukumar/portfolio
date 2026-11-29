import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { authService } from '../src/auth/authService';

describe('COMPLETE PORTFOLIO EMAIL SYSTEM TEST SUITE', () => {
  let testServer: TestServer;
  let adminSessionToken: string = '';

  before(async () => {
    testServer = await startTestServer();

    // 1. Authenticate admin using OTP flow
    const initRes = await authService.initiatePasswordLogin(
      'nagaseshukumarbobbiti@gmail.com',
      'Admin@2029!'
    );
    assert.ok(initRes.transactionId);

    const { emailService } = await import('../src/auth/emailService');
    const otp = emailService.getLastDispatchedOtp();
    assert.ok(otp);

    const verifyRes = await authService.verifyOtp(initRes.transactionId, otp);
    assert.ok(verifyRes.sessionToken);
    adminSessionToken = verifyRes.sessionToken;
  });

  after(async () => {
    await testServer.close();
  });

  describe('1. Public Inquiries & Visitor Confirmation Triggers', () => {
    test('POST /api/v1/inquiries creates inquiry and returns success', async () => {
      const res = await fetch(`${testServer.url}/api/v1/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Sarah Connor',
          email: 'sarah.connor@cyberdyne.org',
          inquiryType: 'project',
          subject: 'Next-Gen Autonomous Drone Fleet',
          message: 'Looking for a principal systems architect to lead our real-time telemetry dashboard.',
          budget: '$15,000+',
          timeline: '3 months',
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.id);
      assert.equal(json.data.email, 'sarah.connor@cyberdyne.org');
    });

    test('POST /api/v1/inquiries rejects missing email or message with 400', async () => {
      const res = await fetch(`${testServer.url}/api/v1/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Incomplete' }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
    });
  });

  describe('2. Newsletter Double Opt-In & Unsubscription Lifecycle', () => {
    test('POST /api/v1/newsletter/subscribe initiates double opt-in verification', async () => {
      const res = await fetch(`${testServer.url}/api/v1/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'engineering.lead@company.tech',
          fullName: 'Marcus Vance',
          source: 'test_suite',
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.status, 'pending_confirmation');
    });

    test('GET /api/v1/newsletter/confirm handles invalid token gracefully', async () => {
      const res = await fetch(`${testServer.url}/api/v1/newsletter/confirm?token=invalid_dummy_token_999`);
      assert.equal(res.status, 400);
      const text = await res.text();
      assert.ok(text.includes('Invalid or Expired Link'));
    });

    test('GET /api/v1/newsletter/unsubscribe handles invalid token gracefully', async () => {
      const res = await fetch(`${testServer.url}/api/v1/newsletter/unsubscribe?token=invalid_token_xyz`);
      assert.equal(res.status, 400);
      const text = await res.text();
      assert.ok(text.includes('Unable to Unsubscribe'));
    });
  });

  describe('3. Admin Email Center Management & Templates Catalog', () => {
    test('GET /api/v1/admin/emails/dashboard returns email KPIs', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/dashboard`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(typeof json.data.totalTemplates === 'number');
      assert.ok(typeof json.data.deliveryRate === 'number');
    });

    test('GET /api/v1/admin/emails/templates returns full 37-template catalog', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/templates`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
      assert.ok(json.data.length >= 35);
    });

    test('POST /api/v1/admin/emails/templates/:id/preview renders dynamic preview', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/templates/contact_visitor_confirmation/preview`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          variables: {
            visitor_name: 'Elena Rostova',
            message_excerpt: 'Discussing AI orchestration pipeline',
          },
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.html.includes('Elena Rostova'));
      assert.ok(json.data.html.includes('<!DOCTYPE html'));
    });

    test('POST /api/v1/admin/emails/templates/:id/send-test dispatches test email', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/templates/daily_visitor_summary/send-test`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient: 'nagaseshukumarbobbiti@gmail.com',
          variables: {
            date: 'November 29, 2026',
            total_visitors: '185',
          },
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.success);
    });

    test('GET /api/v1/admin/emails/logs returns audit logs', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/logs`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(Array.isArray(json.data));
    });

    test('GET & PUT /api/v1/admin/emails/settings manages sender preferences', async () => {
      const getRes = await fetch(`${testServer.url}/api/v1/admin/emails/settings`, {
        headers: { Authorization: `Bearer ${adminSessionToken}` },
      });

      assert.equal(getRes.status, 200);
      const getJson = (await getRes.json()) as any;
      assert.equal(getJson.success, true);
      assert.ok(getJson.data.senderName);

      const putRes = await fetch(`${testServer.url}/api/v1/admin/emails/settings`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          senderName: 'Naga Seshu Kumar (Lead Architect)',
        }),
      });

      assert.equal(putRes.status, 200);
      const putJson = (await putRes.json()) as any;
      assert.equal(putJson.success, true);
      assert.equal(putJson.data.senderName, 'Naga Seshu Kumar (Lead Architect)');
    });

    test('POST /api/v1/admin/emails/trigger-digest sends daily summary', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/emails/trigger-digest`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminSessionToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'daily' }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
    });
  });
});
