import test, { describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, type TestServer } from './helpers';
import { emailService } from '../src/auth/emailService';

describe('Admin Authentication & Security System Tests', () => {
  let testServer: TestServer;
  const AUTHORIZED_EMAIL = 'nagaseshukumarbobbiti@gmail.com';
  const VALID_PASSWORD = '2029';

  before(async () => {
    testServer = await startTestServer();
  });

  after(async () => {
    await testServer.close();
  });

  describe('Password Login Initiation & OTP Generation', () => {
    test('POST /api/v1/auth/login rejects empty payload with 400 validation error', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
      assert.ok(json.error.details.email);
      assert.ok(json.error.details.password);
    });

    test('POST /api/v1/auth/login rejects unauthorized email address with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'unauthorized-user@external.com',
          password: 'SomeRandomPassword123!',
        }),
      });

      assert.equal(res.status, 401);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'UNAUTHORIZED');
    });

    test('POST /api/v1/auth/login rejects authorized email with incorrect password with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
          password: 'wrong_password_999',
        }),
      });

      assert.equal(res.status, 401);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'UNAUTHORIZED');
    });

    test('POST /api/v1/auth/login succeeds with authorized credentials and issues transactionId', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
          password: VALID_PASSWORD,
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.transactionId);
      assert.equal(json.data.resendAvailableInSeconds, 60);
      assert.ok(json.data.maskedEmail.includes('***@'));

      // Verify OTP code was generated and dispatched
      const dispatchedOtp = emailService.getLastDispatchedOtp();
      assert.ok(dispatchedOtp);
      assert.equal(dispatchedOtp.length, 6);
      assert.match(dispatchedOtp, /^\d{6}$/);
    });
  });

  describe('OTP Verification & Session Issuance', () => {
    test('POST /api/v1/auth/verify-otp fails on non-existent transaction', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: '00000000-0000-0000-0000-000000000000',
          otpCode: '123456',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('Invalid or expired'));
    });

    test('POST /api/v1/auth/verify-otp rejects invalid 6-digit code with remaining attempt count', async () => {
      // Step 1: Initiate login to get fresh transaction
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

      // Step 2: Submit wrong OTP
      const res = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          otpCode: '000000',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('attempt(s) remaining'));
    });

    test('POST /api/v1/auth/verify-otp invalidates transaction after exceeding max attempts', async () => {
      // Step 1: Initiate login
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

      // Attempt 5 incorrect OTPs
      for (let i = 0; i < 5; i++) {
        await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId,
            otpCode: `99999${i}`,
          }),
        });
      }

      // 6th attempt should be blocked due to maximum attempts exceeded
      const finalRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          otpCode: '123456',
        }),
      });

      assert.equal(finalRes.status, 400);
      const json = (await finalRes.json()) as any;
      assert.equal(json.success, false);
    });

    test('POST /api/v1/auth/verify-otp succeeds with correct OTP code and issues 24h session token', async () => {
      // Step 1: Initiate login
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
      const validOtp = emailService.getLastDispatchedOtp()!;

      // Step 2: Submit valid OTP
      const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          otpCode: validOtp,
        }),
      });

      assert.equal(verifyRes.status, 200);
      const json = (await verifyRes.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.sessionToken);
      assert.equal(json.data.sessionToken.length, 64); // 256-bit hex
      assert.equal(json.data.admin.email, AUTHORIZED_EMAIL);
      assert.equal(json.data.admin.role, 'super_admin');
      assert.ok(json.data.expiresAt);

      // Step 3: Verify replay attack is prevented (transaction is consumed)
      const replayRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          otpCode: validOtp,
        }),
      });
      assert.equal(replayRes.status, 400);
    });

    test('POST /api/v1/auth/resend-otp enforces strict 60s cooldown', async () => {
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

      // Immediate resend should be rejected with cooldown error
      const resendRes = await fetch(`${testServer.url}/api/v1/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId }),
      });

      assert.equal(resendRes.status, 429);
      const json = (await resendRes.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('wait'));
    });
  });

  describe('Session Authentication & Protected Routes Guard', () => {
    let validSessionToken: string;

    before(async () => {
      // Establish an authenticated session for protected endpoint tests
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
      const validOtp = emailService.getLastDispatchedOtp()!;

      const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId,
          otpCode: validOtp,
        }),
      });
      const json = (await verifyRes.json()) as any;
      validSessionToken = json.data.sessionToken;
    });

    test('GET /api/v1/auth/me returns 401 when no token is provided', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/me`);
      assert.equal(res.status, 401);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'UNAUTHORIZED');
    });

    test('GET /api/v1/auth/me returns 401 for invalid or tampered token', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/me`, {
        headers: {
          Authorization: 'Bearer invalid_tampered_token_string_9999',
        },
      });
      assert.equal(res.status, 401);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
    });

    test('GET /api/v1/auth/me returns authenticated admin user for valid Bearer token', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/me`, {
        headers: {
          Authorization: `Bearer ${validSessionToken}`,
        },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.admin.email, AUTHORIZED_EMAIL);
      assert.equal(json.data.admin.role, 'super_admin');
      assert.equal(json.data.admin.fullName, 'Naga Seshu Kumar');
    });

    test('GET /api/v1/admin/overview is accessible with valid admin session', async () => {
      const res = await fetch(`${testServer.url}/api/v1/admin/overview`, {
        headers: {
          Authorization: `Bearer ${validSessionToken}`,
        },
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.equal(json.data.admin.email, AUTHORIZED_EMAIL);
      assert.equal(json.data.admin.role, 'super_admin');
      assert.equal(json.data.engineStatus, '3D Engine Operational');
    });

    test('POST /api/v1/auth/logout revokes session and blocks further access', async () => {
      // 1. Logout
      const logoutRes = await fetch(`${testServer.url}/api/v1/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${validSessionToken}`,
        },
      });
      assert.equal(logoutRes.status, 200);

      // 2. Subsequent call with same token must now fail with 401
      const meRes = await fetch(`${testServer.url}/api/v1/auth/me`, {
        headers: {
          Authorization: `Bearer ${validSessionToken}`,
        },
      });
      assert.equal(meRes.status, 401);
    });
  });

  describe('Google OAuth Verification Flow', () => {
    test('POST /api/v1/auth/google rejects non-allowlisted email with 403', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'unknown-google-user@gmail.com',
          isEmailVerified: true,
        }),
      });

      assert.equal(res.status, 403);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('not on the authorized administrator allowlist'));
    });

    test('POST /api/v1/auth/google rejects unverified Google account with 403', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
          isEmailVerified: false,
        }),
      });

      assert.equal(res.status, 403);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('Verified email is required'));
    });

    test('POST /api/v1/auth/google succeeds for verified allowlisted administrator and enforces mandatory OTP', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
          isEmailVerified: true,
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.transactionId);
      assert.equal(json.data.requiresOtp, true);
      assert.ok(json.data.maskedEmail.includes('***@'));

      // Mandatory 2FA verification completes the session
      const validOtp = emailService.getLastDispatchedOtp()!;
      const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: json.data.transactionId,
          otpCode: validOtp,
        }),
      });
      assert.equal(verifyRes.status, 200);
      const verifyJson = (await verifyRes.json()) as any;
      assert.ok(verifyJson.data.sessionToken);
      assert.equal(verifyJson.data.admin.email, AUTHORIZED_EMAIL);
      assert.equal(verifyJson.data.admin.role, 'super_admin');
    });
  });

  describe('Password Recovery & Reset Tests', () => {
    test('POST /api/v1/auth/forgot-password returns 200 neutral message for unknown email', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'unknown-account-random@example.com',
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.message.includes('recovery instructions have been sent'));
    });

    test('POST /api/v1/auth/forgot-password dispatches recovery instructions for authorized admin', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
        }),
      });

      assert.equal(res.status, 200);
      const json = (await res.json()) as any;
      assert.equal(json.success, true);
      assert.ok(json.data.message.includes('recovery instructions have been sent'));
    });

    test('POST /api/v1/auth/reset-password rejects passwords shorter than 6 characters', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'some-random-token-123456',
          newPassword: 'short',
          confirmPassword: 'short',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.equal(json.error.code, 'VALIDATION_ERROR');
    });

    test('POST /api/v1/auth/reset-password rejects password without uppercase letter', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'some-random-token-123456',
          newPassword: 'pass!1',
          confirmPassword: 'pass!1',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('uppercase'));
    });

    test('POST /api/v1/auth/reset-password rejects password without special character', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'some-random-token-123456',
          newPassword: 'Password1',
          confirmPassword: 'Password1',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('special character'));
    });

    test('POST /api/v1/auth/reset-password rejects mismatched passwords', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'some-random-token-123456',
          newPassword: 'ValidLongPassword2029!#1',
          confirmPassword: 'DifferentLongPassword2029!#2',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('do not match'));
    });

    test('POST /api/v1/auth/reset-password rejects invalid or expired token', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'invalid_non_existent_token_999999999999',
          newPassword: 'ValidLongPassword2029!#1',
          confirmPassword: 'ValidLongPassword2029!#1',
        }),
      });

      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('invalid or has already been used'));
    });
  });

  describe('Authenticated Password Change & Database Persistence', () => {
    let sessionToken: string;

    before(async () => {
      // Authenticate to get sessionToken
      const loginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: AUTHORIZED_EMAIL,
          password: VALID_PASSWORD,
        }),
      });
      const loginJson = (await loginRes.json()) as any;
      const validOtp = emailService.getLastDispatchedOtp()!;
      const verifyRes = await fetch(`${testServer.url}/api/v1/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: loginJson.data.transactionId,
          otpCode: validOtp,
        }),
      });
      const verifyJson = (await verifyRes.json()) as any;
      sessionToken = verifyJson.data.sessionToken;
    });

    test('POST /api/v1/auth/change-password rejects unauthenticated request with 401', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: VALID_PASSWORD,
          newPassword: 'NewSecretPass@2029!',
          confirmPassword: 'NewSecretPass@2029!',
        }),
      });
      assert.equal(res.status, 401);
    });

    test('POST /api/v1/auth/change-password rejects password shorter than 6 characters', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          currentPassword: VALID_PASSWORD,
          newPassword: 'Ab@1',
          confirmPassword: 'Ab@1',
        }),
      });
      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
    });

    test('POST /api/v1/auth/change-password rejects password without uppercase letter', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          currentPassword: VALID_PASSWORD,
          newPassword: 'secret@2029!',
          confirmPassword: 'secret@2029!',
        }),
      });
      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
    });

    test('POST /api/v1/auth/change-password rejects password without special character', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          currentPassword: VALID_PASSWORD,
          newPassword: 'SecretPass2029',
          confirmPassword: 'SecretPass2029',
        }),
      });
      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
    });

    test('POST /api/v1/auth/change-password rejects incorrect current password', async () => {
      const res = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          currentPassword: 'wrong_current_password_123',
          newPassword: 'NewSecretPass@2029!',
          confirmPassword: 'NewSecretPass@2029!',
        }),
      });
      assert.equal(res.status, 400);
      const json = (await res.json()) as any;
      assert.equal(json.success, false);
      assert.ok(json.message.includes('Current password is incorrect'));
    });

    test('POST /api/v1/auth/change-password successfully updates password and new password is required for subsequent logins', async () => {
      const NEW_PWD = 'NewSecretPass@2029!';

      try {
        // 1. Change password
        const changeRes = await fetch(`${testServer.url}/api/v1/auth/change-password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({
            currentPassword: VALID_PASSWORD,
            newPassword: NEW_PWD,
            confirmPassword: NEW_PWD,
          }),
        });
        assert.equal(changeRes.status, 200);
        const changeJson = (await changeRes.json()) as any;
        assert.equal(changeJson.success, true);

        // 2. Old password should now fail
        const oldLoginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: AUTHORIZED_EMAIL,
            password: VALID_PASSWORD,
          }),
        });
        assert.equal(oldLoginRes.status, 401);

        // 3. New password should succeed
        const newLoginRes = await fetch(`${testServer.url}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: AUTHORIZED_EMAIL,
            password: NEW_PWD,
          }),
        });
        assert.equal(newLoginRes.status, 200);
        const newLoginJson = (await newLoginRes.json()) as any;
        assert.equal(newLoginJson.success, true);
        assert.ok(newLoginJson.data.transactionId);
      } finally {
        // 4. Restore original baseline password so all test suites remain idempotent
        await fetch(`${testServer.url}/api/v1/auth/change-password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({
            currentPassword: NEW_PWD,
            newPassword: VALID_PASSWORD,
            confirmPassword: VALID_PASSWORD,
          }),
        });
      }
    });
  });
});
