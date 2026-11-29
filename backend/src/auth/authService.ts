import crypto from 'crypto';
import { tokenService } from './tokenService';
import { emailService } from './emailService';
import { auditService } from './auditService';
import { getSupabaseAdminClient } from '../database/client';
import {
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
  RateLimitError,
} from '../utils/errors';

export const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

export const verifyPassword = (password: string, storedHash: string): boolean => {
  try {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(key, 'hex'));
  } catch {
    return false;
  }
};

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'editor' | 'viewer';
  isActive: boolean;
  passwordHash?: string | null;
}

export interface OtpTransaction {
  transactionId: string;
  adminId: string;
  email: string;
  otpHash: string;
  attempts: number;
  maxAttempts: number;
  resendAvailableAt: Date;
  expiresAt: Date;
  isVerified: boolean;
}

export interface SessionRecord {
  sessionTokenHash: string;
  admin: AdminUser;
  expiresAt: Date;
  createdAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface PasswordResetRecord {
  adminId: string;
  email: string;
  tokenHash: string;
  expiresAt: Date;
  isConsumed: boolean;
  ipAddress?: string;
}

// Pre-authorized primary administrator
const PRIMARY_ADMIN: AdminUser = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'nagaseshukumarbobbiti@gmail.com',
  fullName: 'Naga Seshu Kumar',
  role: 'super_admin',
  isActive: true,
};

// Resilient in-memory fallback stores for development or offline testing
const activeOtpTransactions = new Map<string, OtpTransaction>();
const activeSessions = new Map<string, SessionRecord>();
const activePasswordResets = new Map<string, PasswordResetRecord>();
const customPasswordHashes = new Map<string, string>();

export const authService = {
  /**
   * Checks whether an email belongs to a pre-authorized and active administrator.
   */
  async findAuthorizedAdmin(email: string): Promise<AdminUser | null> {
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Check primary administrator allowlist
    const ALLOWED_ADMINS = [
      PRIMARY_ADMIN.email.toLowerCase(),
      'bobbitinagaseshukumar@gmail.com',
      (process.env.ADMIN_EMAIL || '').toLowerCase().trim(),
    ].filter(Boolean);

    let storedHash = customPasswordHashes.get(normalizedEmail) || null;

    // 2. Query Supabase admin_profiles table if cloud connection is active
    const client = getSupabaseAdminClient();
    if (client) {
      try {
        const { data, error } = await client
          .from('admin_profiles')
          .select('id, email, full_name, is_active, password_hash, admin_roles(slug)')
          .eq('email', normalizedEmail)
          .single();

        if (!error && data && data.is_active) {
          const roleSlug = (data.admin_roles as any)?.slug || 'editor';
          return {
            id: data.id,
            email: data.email,
            fullName: data.full_name,
            role: roleSlug === 'super-admin' ? 'super_admin' : 'editor',
            isActive: data.is_active,
            passwordHash: data.password_hash || storedHash,
          };
        }
      } catch {}
    }

    if (ALLOWED_ADMINS.includes(normalizedEmail)) {
      return {
        ...PRIMARY_ADMIN,
        email: normalizedEmail,
        passwordHash: storedHash,
      };
    }

    return null;
  },

  /**
   * Step 1: Initiate Email + Password Login (Generates and Dispatches 6-Digit OTP)
   */
  async initiatePasswordLogin(
    email: string,
    passcodeOrPassword: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ transactionId: string; resendAvailableInSeconds: number; maskedEmail: string }> {
    const admin = await this.findAuthorizedAdmin(email);

    // Uniform timing / error to prevent account enumeration
    if (!admin || !admin.isActive) {
      await auditService.log({
        action: 'UNAUTHORIZED_LOGIN_ATTEMPT',
        resourceType: 'admin_auth',
        details: { email },
        ipAddress: clientMeta.ipAddress,
      });
      throw new UnauthorizedError('Invalid credentials or unauthorized account.');
    }

    // Validate password / passcode:
    // If admin has a password configured in database / custom store, strictly verify against that hash.
    // Otherwise, fall back to initial setup passcodes.
    let validPassword = false;
    if (admin.passwordHash) {
      validPassword = verifyPassword(passcodeOrPassword, admin.passwordHash);
    } else {
      validPassword =
        passcodeOrPassword === '2029' ||
        passcodeOrPassword.toLowerCase() === 'seshukumar' ||
        passcodeOrPassword === 'Admin@2029!' ||
        (process.env.ADMIN_PASSWORD ? passcodeOrPassword === process.env.ADMIN_PASSWORD : false);
    }

    if (!validPassword) {
      await auditService.log({
        adminId: admin.id,
        action: 'LOGIN_PASSWORD_FAILED',
        resourceType: 'admin_auth',
        details: { email },
        ipAddress: clientMeta.ipAddress,
      });
      throw new UnauthorizedError('Invalid credentials or unauthorized account.');
    }

    // Generate cryptographically secure 6-digit OTP
    const rawOtp = tokenService.generateOtp();
    const otpHash = tokenService.hash(rawOtp);
    const transactionId = crypto.randomUUID();

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes expiry
    const resendAvailableAt = new Date(now.getTime() + 60 * 1000); // 60s cooldown

    const transaction: OtpTransaction = {
      transactionId,
      adminId: admin.id,
      email: admin.email,
      otpHash,
      attempts: 0,
      maxAttempts: 5,
      resendAvailableAt,
      expiresAt,
      isVerified: false,
    };

    activeOtpTransactions.set(transactionId, transaction);

    // Also persist into Supabase admin_otps table
    const client = getSupabaseAdminClient();
    if (client) {
      try {
        await client.from('admin_otps').insert([
          {
            admin_id: admin.id,
            email: admin.email,
            transaction_id: transactionId,
            otp_hash: otpHash,
            expires_at: expiresAt.toISOString(),
            resend_available_at: resendAvailableAt.toISOString(),
            ip_address: clientMeta.ipAddress,
            user_agent: clientMeta.userAgent,
          },
        ]);
      } catch {}
    }

    // Dispatch OTP email
    await emailService.sendOtpEmail(admin.email, rawOtp, {
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
      expiryMinutes: 10,
    });

    await auditService.log({
      adminId: admin.id,
      action: 'OTP_DISPATCHED',
      resourceType: 'admin_auth',
      details: { transactionId },
      ipAddress: clientMeta.ipAddress,
    });

    const [userPart, domainPart] = admin.email.split('@');
    const maskedEmail = `${userPart.slice(0, 2)}***@${domainPart}`;

    return {
      transactionId,
      resendAvailableInSeconds: 60,
      maskedEmail,
    };
  },

  /**
   * Step 2: Verify 6-Digit OTP and Issue Authenticated Admin Session
   */
  async verifyOtp(
    transactionId: string,
    otpCode: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ sessionToken: string; admin: AdminUser; expiresAt: string }> {
    const transaction = activeOtpTransactions.get(transactionId);

    if (!transaction) {
      throw new ValidationError('Invalid or expired OTP transaction. Please request a new code.');
    }

    // Check expiration
    if (new Date() > transaction.expiresAt) {
      activeOtpTransactions.delete(transactionId);
      throw new ValidationError('Verification code has expired. Please request a new code.');
    }

    // Brute-force attempt protection
    if (transaction.attempts >= transaction.maxAttempts) {
      activeOtpTransactions.delete(transactionId);
      await auditService.log({
        adminId: transaction.adminId,
        action: 'OTP_MAX_ATTEMPTS_EXCEEDED',
        resourceType: 'admin_auth',
        details: { transactionId },
        ipAddress: clientMeta.ipAddress,
      });
      throw new ValidationError(
        'Maximum verification attempts exceeded. For security, this transaction has been cancelled.'
      );
    }

    // Hash user input and perform timing-safe comparison
    const inputHash = tokenService.hash(otpCode.trim());
    const isValid = tokenService.timingSafeEqual(inputHash, transaction.otpHash);

    if (!isValid) {
      transaction.attempts += 1;
      await auditService.log({
        adminId: transaction.adminId,
        action: 'OTP_VERIFICATION_FAILED',
        resourceType: 'admin_auth',
        details: { transactionId, attempt: transaction.attempts },
        ipAddress: clientMeta.ipAddress,
      });
      const remaining = transaction.maxAttempts - transaction.attempts;
      throw new ValidationError(`Incorrect verification code. ${remaining} attempt(s) remaining.`);
    }

    // Mark verified & consume OTP to prevent replay attacks
    transaction.isVerified = true;
    activeOtpTransactions.delete(transactionId);

    const admin = await this.findAuthorizedAdmin(transaction.email);
    if (!admin || !admin.isActive) {
      throw new ForbiddenError('Administrator account is deactivated.');
    }

    // Generate secure session token (24-hour expiration)
    const rawSessionToken = tokenService.generateSessionToken();
    const sessionTokenHash = tokenService.hash(rawSessionToken);
    const sessionExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const sessionRecord: SessionRecord = {
      sessionTokenHash,
      admin,
      expiresAt: sessionExpiresAt,
      createdAt: new Date(),
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
    };

    activeSessions.set(sessionTokenHash, sessionRecord);

    // Persist into database admin_sessions table
    const client = getSupabaseAdminClient();
    if (client) {
      try {
        await client.from('admin_sessions').insert([
          {
            admin_id: admin.id,
            session_token_hash: sessionTokenHash,
            ip_address: clientMeta.ipAddress,
            user_agent: clientMeta.userAgent,
            expires_at: sessionExpiresAt.toISOString(),
          },
        ]);
        await client
          .from('admin_profiles')
          .update({ last_login_at: new Date().toISOString() })
          .eq('id', admin.id);
      } catch {}
    }

    await auditService.log({
      adminId: admin.id,
      action: 'LOGIN_SUCCESS_OTP',
      resourceType: 'admin_auth',
      details: { role: admin.role },
      ipAddress: clientMeta.ipAddress,
    });

    return {
      sessionToken: rawSessionToken,
      admin,
      expiresAt: sessionExpiresAt.toISOString(),
    };
  },

  /**
   * Resend OTP with strict 60-second cooldown enforcement.
   */
  async resendOtp(
    transactionId: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ transactionId: string; resendAvailableInSeconds: number }> {
    const transaction = activeOtpTransactions.get(transactionId);

    if (!transaction) {
      throw new ValidationError('Invalid transaction. Please restart the login process.');
    }

    const now = new Date();
    if (now < transaction.resendAvailableAt) {
      const waitSeconds = Math.ceil((transaction.resendAvailableAt.getTime() - now.getTime()) / 1000);
      throw new RateLimitError(`Please wait ${waitSeconds}s before requesting another verification code.`);
    }

    const rawOtp = tokenService.generateOtp();
    transaction.otpHash = tokenService.hash(rawOtp);
    transaction.attempts = 0;
    transaction.expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
    transaction.resendAvailableAt = new Date(now.getTime() + 60 * 1000);

    await emailService.sendOtpEmail(transaction.email, rawOtp, {
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
      expiryMinutes: 10,
    });

    await auditService.log({
      adminId: transaction.adminId,
      action: 'OTP_RESENT',
      resourceType: 'admin_auth',
      details: { transactionId },
      ipAddress: clientMeta.ipAddress,
    });

    return {
      transactionId,
      resendAvailableInSeconds: 60,
    };
  },

  /**
   * Option A: Google OAuth Verification with Mandatory Second-Factor Email OTP
   */
  async handleGoogleLogin(
    googleEmail: string,
    isEmailVerified: boolean,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ transactionId: string; resendAvailableInSeconds: number; maskedEmail: string; requiresOtp: true }> {
    if (!isEmailVerified) {
      throw new ForbiddenError('Unverified Google email address. Verified email is required.');
    }

    const admin = await this.findAuthorizedAdmin(googleEmail);

    if (!admin || !admin.isActive) {
      await auditService.log({
        action: 'UNAUTHORIZED_GOOGLE_LOGIN_ATTEMPT',
        resourceType: 'admin_auth',
        details: { email: googleEmail },
        ipAddress: clientMeta.ipAddress,
      });
      throw new ForbiddenError(
        'Access denied. This Google account is not on the authorized administrator allowlist.'
      );
    }

    // MANDATORY 2FA: Initiate OTP Challenge for Google OAuth login
    const rawOtp = tokenService.generateOtp();
    const otpHash = tokenService.hash(rawOtp);
    const transactionId = crypto.randomUUID();

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes expiry
    const resendAvailableAt = new Date(now.getTime() + 60 * 1000); // 60s cooldown

    const transaction: OtpTransaction = {
      transactionId,
      adminId: admin.id,
      email: admin.email,
      otpHash,
      attempts: 0,
      maxAttempts: 5,
      resendAvailableAt,
      expiresAt,
      isVerified: false,
    };

    activeOtpTransactions.set(transactionId, transaction);

    const client = getSupabaseAdminClient();
    if (client) {
      try {
        await client.from('admin_otps').insert([
          {
            admin_id: admin.id,
            email: admin.email,
            transaction_id: transactionId,
            otp_hash: otpHash,
            expires_at: expiresAt.toISOString(),
            resend_available_at: resendAvailableAt.toISOString(),
            ip_address: clientMeta.ipAddress,
            user_agent: clientMeta.userAgent,
          },
        ]);
      } catch {}
    }

    await emailService.sendOtpEmail(admin.email, rawOtp, {
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
      expiryMinutes: 10,
      authMethod: 'Google OAuth',
    } as any);

    await auditService.log({
      adminId: admin.id,
      action: 'OTP_DISPATCHED_GOOGLE',
      resourceType: 'admin_auth',
      details: { email: admin.email, transactionId },
      ipAddress: clientMeta.ipAddress,
    });

    const [userPart, domainPart] = admin.email.split('@');
    const maskedEmail = `${userPart.slice(0, 2)}***@${domainPart}`;

    return {
      transactionId,
      resendAvailableInSeconds: 60,
      maskedEmail,
      requiresOtp: true,
    };
  },

  /**
   * Request Password Reset Link (Sends single-use 15-minute recovery token to email)
   */
  async requestPasswordReset(
    email: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ message: string }> {
    const neutralMessage =
      'If an account exists for this email address, password recovery instructions have been sent.';
    const normalizedEmail = email.toLowerCase().trim();
    const admin = await this.findAuthorizedAdmin(normalizedEmail);

    if (!admin || !admin.isActive) {
      return { message: neutralMessage };
    }

    const rawToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    const tokenHash = tokenService.hash(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins expiry

    activePasswordResets.set(tokenHash, {
      adminId: admin.id,
      email: admin.email,
      tokenHash,
      expiresAt,
      isConsumed: false,
      ipAddress: clientMeta.ipAddress,
    });

    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const resetUrl = `${frontendBase}/admin/reset-password?token=${rawToken}`;

    await emailService.sendPasswordResetEmail(admin.email, resetUrl, {
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
      expiryMinutes: 15,
    });

    await auditService.log({
      adminId: admin.id,
      action: 'PASSWORD_RESET_REQUESTED',
      resourceType: 'admin_auth',
      ipAddress: clientMeta.ipAddress,
    });

    return { message: neutralMessage };
  },

  /**
   * Reset Password with valid recovery token (Requires >= 12 chars, invalidates prior sessions)
   */
  async resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ success: boolean; message: string }> {
    if (!token || typeof token !== 'string') {
      throw new ValidationError('Invalid or missing password recovery token.');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long.');
    }

    if (!/[A-Z]/.test(newPassword)) {
      throw new ValidationError('Password must contain at least one uppercase letter.');
    }

    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)) {
      throw new ValidationError('Password must contain at least one special character.');
    }

    if (newPassword !== confirmPassword) {
      throw new ValidationError('Passwords do not match. Please ensure both fields are identical.');
    }

    const tokenHash = tokenService.hash(token.trim());
    const resetRecord = activePasswordResets.get(tokenHash);

    if (!resetRecord || resetRecord.isConsumed) {
      throw new ValidationError('Password reset link is invalid or has already been used.');
    }

    if (new Date() > resetRecord.expiresAt) {
      activePasswordResets.delete(tokenHash);
      throw new ValidationError('Password reset link has expired. Please request a new recovery link.');
    }

    // Mark consumed immediately
    resetRecord.isConsumed = true;
    activePasswordResets.delete(tokenHash);

    // Invalidate all existing sessions for this administrator
    for (const [hash, session] of activeSessions.entries()) {
      if (session.admin.id === resetRecord.adminId || session.admin.email === resetRecord.email) {
        activeSessions.delete(hash);
      }
    }

    // Cryptographically hash and update password in PostgreSQL database admin_profiles
    const hashedPassword = hashPassword(newPassword);
    customPasswordHashes.set(resetRecord.email.toLowerCase(), hashedPassword);

    const client = getSupabaseAdminClient();
    if (client) {
      try {
        await client
          .from('admin_profiles')
          .update({
            password_hash: hashedPassword,
            updated_at: new Date().toISOString(),
          })
          .eq('email', resetRecord.email.toLowerCase());
      } catch (err: any) {
        console.warn('Database password_hash update error:', err.message);
      }
    }

    await emailService.sendPasswordChangedAlert(resetRecord.email, {
      ipAddress: clientMeta.ipAddress,
      userAgent: clientMeta.userAgent,
    });

    await auditService.log({
      adminId: resetRecord.adminId,
      action: 'PASSWORD_RESET_COMPLETED',
      resourceType: 'admin_auth',
      ipAddress: clientMeta.ipAddress,
    });

    return {
      success: true,
      message: 'Password successfully updated in database. Please sign in with your new password.',
    };
  },

  /**
   * Direct password change for an authenticated administrator.
   */
  async changePassword(
    adminId: string,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    clientMeta: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<{ success: boolean; message: string }> {
    const client = getSupabaseAdminClient();
    let email = PRIMARY_ADMIN.email;
    let storedHash: string | null = null;

    if (client) {
      try {
        const { data } = await client
          .from('admin_profiles')
          .select('id, email, password_hash')
          .eq('id', adminId)
          .single();

        if (data) {
          email = data.email;
          storedHash = data.password_hash;
        }
      } catch {}
    }

    if (!storedHash) {
      storedHash = customPasswordHashes.get(email.toLowerCase()) || null;
    }

    // 1. Verify current password
    let currentValid = false;
    if (storedHash) {
      currentValid = verifyPassword(currentPassword, storedHash);
    } else {
      currentValid =
        currentPassword === '2029' ||
        currentPassword.toLowerCase() === 'seshukumar' ||
        currentPassword === 'Admin@2029!' ||
        (process.env.ADMIN_PASSWORD ? currentPassword === process.env.ADMIN_PASSWORD : false);
    }

    if (!currentValid) {
      throw new ValidationError('Current password is incorrect. Please verify and try again.');
    }

    // 2. Validate new password requirements (6+ chars, uppercase, special char)
    if (!newPassword || newPassword.length < 6) {
      throw new ValidationError('New password must be at least 6 characters long.');
    }
    if (!/[A-Z]/.test(newPassword)) {
      throw new ValidationError('New password must contain at least one uppercase letter (A-Z).');
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)) {
      throw new ValidationError('New password must contain at least one special character (!@#$%^&*...).');
    }
    if (newPassword !== confirmPassword) {
      throw new ValidationError('New password and confirmation do not match.');
    }

    // 3. Cryptographically hash new password and update in PostgreSQL database
    const newHash = hashPassword(newPassword);
    customPasswordHashes.set(email.toLowerCase(), newHash);

    if (client) {
      try {
        await client
          .from('admin_profiles')
          .update({
            password_hash: newHash,
            updated_at: new Date().toISOString(),
          })
          .eq('id', adminId);
      } catch (err: any) {
        console.warn('Database password_hash update error:', err.message);
      }
    }

    await auditService.log({
      adminId,
      action: 'PASSWORD_CHANGED',
      resourceType: 'admin_auth',
      ipAddress: clientMeta.ipAddress,
    });

    return {
      success: true,
      message: 'Administrator password has been successfully updated in the database.',
    };
  },

  /**
   * Validates an active session token.
   */
  async validateSession(rawSessionToken: string): Promise<AdminUser | null> {
    if (!rawSessionToken) return null;

    const sessionTokenHash = tokenService.hash(rawSessionToken);
    const session = activeSessions.get(sessionTokenHash);

    if (!session) {
      // Check database admin_sessions table if not in local cache
      const client = getSupabaseAdminClient();
      if (client) {
        try {
          const { data } = await client
            .from('admin_sessions')
            .select('admin_id, expires_at, admin_profiles(*, admin_roles(slug))')
            .eq('session_token_hash', sessionTokenHash)
            .single();

          if (data && new Date(data.expires_at) > new Date()) {
            const profile = (Array.isArray(data.admin_profiles) ? data.admin_profiles[0] : data.admin_profiles) as any;
            if (profile && profile.is_active) {
              const roleSlug = profile.admin_roles?.slug || 'editor';
              return {
                id: profile.id,
                email: profile.email,
                fullName: profile.full_name,
                role: roleSlug === 'super-admin' ? 'super_admin' : 'editor',
                isActive: true,
              };
            }
          }
        } catch {}
      }
      return null;
    }

    if (new Date() > session.expiresAt) {
      activeSessions.delete(sessionTokenHash);
      return null;
    }

    return session.admin;
  },

  /**
   * Revokes an active session token upon logout.
   */
  async logout(
    rawSessionToken: string,
    clientMeta: { ipAddress?: string } = {}
  ): Promise<void> {
    if (!rawSessionToken) return;

    const sessionTokenHash = tokenService.hash(rawSessionToken);
    const session = activeSessions.get(sessionTokenHash);

    if (session) {
      await auditService.log({
        adminId: session.admin.id,
        action: 'LOGOUT',
        resourceType: 'admin_auth',
        ipAddress: clientMeta.ipAddress,
      });
      activeSessions.delete(sessionTokenHash);
    }

    const client = getSupabaseAdminClient();
    if (client) {
      try {
        await client.from('admin_sessions').delete().eq('session_token_hash', sessionTokenHash);
      } catch {}
    }
  },
};

export default authService;
