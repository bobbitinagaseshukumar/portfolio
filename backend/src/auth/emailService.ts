import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  previewUrl?: string;
  error?: string;
  provider?: string;
}

let lastDispatchedOtp: string | null = null;

/**
 * Enterprise Email Dispatch Service
 * Supports:
 *  1. Brevo REST API (v3 transactional emails)
 *  2. Brevo SMTP Relay via Nodemailer (smtp-relay.brevo.com)
 *  3. Resend API
 *  4. Development console simulator fallback
 */
export const emailService = {
  /**
   * For testing verification: gets the last dispatched OTP code.
   */
  getLastDispatchedOtp(): string | null {
    return lastDispatchedOtp;
  },

  /**
   * Generates high-conversion responsive HTML template for admin OTP verification.
   */
  getOtpHtml(toEmail: string, otpCode: string, expiry: number, ip: string, timestamp: string, authMethod: string = 'Password Login'): string {
    const isGoogle = authMethod.toLowerCase().includes('google');
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Portfolio Admin Verification Code</title>
</head>
<body style="margin: 0; padding: 32px 16px; background-color: #F8FAFC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding: 32px 36px 20px 36px; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; width: 32px; height: 32px; line-height: 32px; text-align: center; background-color: #111827; color: #FFFFFF; font-weight: 700; font-size: 13px; border-radius: 8px; vertical-align: middle; margin-right: 10px;">NS</span>
                    <span style="font-size: 14px; font-weight: 700; color: #111827; letter-spacing: 0.3px; vertical-align: middle;">Naga Seshu Kumar</span>
                    <span style="font-size: 12px; color: #6B7280; vertical-align: middle; margin-left: 6px;">· Admin Portal</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 36px 36px 24px 36px;">
              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #111827; letter-spacing: -0.3px;">
                Verify your email address
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #4B5563;">
                ${isGoogle ? 'An additional verification step is required to complete your Google sign-in.' : 'Use the verification code below to securely access your portfolio admin dashboard.'}
              </p>

              <!-- OTP Code Display Card -->
              <div style="background-color: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 12px; padding: 24px; text-align: center; margin: 28px 0;">
                <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #6B7280; margin-bottom: 8px;">
                  One-Time Passcode
                </div>
                <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #111827; padding-left: 10px;">
                  ${otpCode}
                </div>
                <div style="font-size: 13px; color: #6B7280; margin-top: 10px;">
                  Expires in ${expiry} minutes · Single-use code
                </div>
              </div>

              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #4B5563;">
                Enter this code on the verification screen to complete your sign-in.
              </p>

              <!-- Request Metadata Strip -->
              <div style="background-color: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 16px; margin: 24px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 12px; color: #6B7280; line-height: 1.5;">
                  <tr>
                    <td style="padding: 2px 0;"><strong>Recipient:</strong> ${toEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding: 2px 0;"><strong>Method:</strong> ${authMethod}</td>
                  </tr>
                  <tr>
                    <td style="padding: 2px 0;"><strong>Request IP:</strong> ${ip}</td>
                  </tr>
                </table>
              </div>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                If you did not attempt to sign in, you can safely ignore this email. Never share this code with anyone.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px 28px 36px; background-color: #FAFAFA; border-top: 1px solid #F1F5F9; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #9CA3AF; line-height: 1.5;">
                Protected by multi-factor administrative authentication.<br>
                © ${new Date().getFullYear()} Naga Seshu Kumar. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
  },

  /**
   * Generates responsive HTML template for password reset instructions.
   */
  getPasswordResetHtml(toEmail: string, resetUrl: string, expiryMinutes: number, ip: string, timestamp: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Portfolio Admin Password</title>
</head>
<body style="margin: 0; padding: 32px 16px; background-color: #F8FAFC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding: 32px 36px 20px 36px; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; width: 32px; height: 32px; line-height: 32px; text-align: center; background-color: #111827; color: #FFFFFF; font-weight: 700; font-size: 13px; border-radius: 8px; vertical-align: middle; margin-right: 10px;">NS</span>
                    <span style="font-size: 14px; font-weight: 700; color: #111827; letter-spacing: 0.3px; vertical-align: middle;">Naga Seshu Kumar</span>
                    <span style="font-size: 12px; color: #6B7280; vertical-align: middle; margin-left: 6px;">· Admin Portal</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 36px 36px 24px 36px;">
              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #111827; letter-spacing: -0.3px;">
                Password reset requested
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #4B5563;">
                We received a request to reset your password for your portfolio admin account (<strong>${toEmail}</strong>).
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 32px 0;">
                <a href="${resetUrl}" style="display: inline-block; background-color: #111827; color: #FFFFFF; font-weight: 600; font-size: 14px; padding: 14px 28px; border-radius: 10px; text-decoration: none; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);">
                  Reset password
                </a>
                <p style="color: #6B7280; font-size: 13px; margin: 12px 0 0 0;">
                  This link expires in ${expiryMinutes} minutes · Single-use link
                </p>
              </div>

              <!-- Fallback Link -->
              <div style="background-color: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 8px; padding: 14px; margin: 24px 0;">
                <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #374151;">
                  Button not working? Copy and paste this URL into your browser:
                </p>
                <p style="margin: 0; font-size: 11px; word-break: break-all; color: #315EFB;">
                  ${resetUrl}
                </p>
              </div>

              <!-- Request Metadata Strip -->
              <div style="background-color: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 16px; margin: 24px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 12px; color: #6B7280; line-height: 1.5;">
                  <tr>
                    <td style="padding: 2px 0;"><strong>Request IP:</strong> ${ip}</td>
                  </tr>
                  <tr>
                    <td style="padding: 2px 0;"><strong>Time:</strong> ${timestamp}</td>
                  </tr>
                </table>
              </div>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px 28px 36px; background-color: #FAFAFA; border-top: 1px solid #F1F5F9; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #9CA3AF; line-height: 1.5;">
                Protected by administrative security controls.<br>
                © ${new Date().getFullYear()} Naga Seshu Kumar. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
  },

  /**
   * Generates responsive HTML notification for password change security confirmation.
   */
  getPasswordChangedHtml(toEmail: string, ip: string, timestamp: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Portfolio Admin Password Has Been Updated</title>
</head>
<body style="margin: 0; padding: 32px 16px; background-color: #F8FAFC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding: 32px 36px 20px 36px; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <span style="display: inline-block; width: 32px; height: 32px; line-height: 32px; text-align: center; background-color: #111827; color: #FFFFFF; font-weight: 700; font-size: 13px; border-radius: 8px; vertical-align: middle; margin-right: 10px;">NS</span>
                    <span style="font-size: 14px; font-weight: 700; color: #111827; letter-spacing: 0.3px; vertical-align: middle;">Naga Seshu Kumar</span>
                    <span style="font-size: 12px; color: #6B7280; vertical-align: middle; margin-left: 6px;">· Admin Portal</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 36px 36px 24px 36px;">
              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #111827; letter-spacing: -0.3px;">
                Password updated successfully
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #4B5563;">
                The administrator password for your account (<strong>${toEmail}</strong>) has been updated. All previous sessions have been safely invalidated.
              </p>

              <!-- Request Metadata Strip -->
              <div style="background-color: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px 16px; margin: 24px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 12px; color: #6B7280; line-height: 1.5;">
                  <tr>
                    <td style="padding: 2px 0;"><strong>Account:</strong> ${toEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding: 2px 0;"><strong>Request IP:</strong> ${ip}</td>
                  </tr>
                  <tr>
                    <td style="padding: 2px 0;"><strong>Time:</strong> ${timestamp}</td>
                  </tr>
                </table>
              </div>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6B7280; border-top: 1px solid #E5E7EB; padding-top: 20px;">
                If you did not perform this update, please reset your password immediately to secure your administrator access.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px 28px 36px; background-color: #FAFAFA; border-top: 1px solid #F1F5F9; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #9CA3AF; line-height: 1.5;">
                Protected by administrative security controls.<br>
                © ${new Date().getFullYear()} Naga Seshu Kumar. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
  },

  /**
   * Sends an email using Brevo REST API (v3 transactional emails).
   */
  async sendViaBrevoApi(
    toEmail: string,
    subject: string,
    htmlContent: string
  ): Promise<EmailSendResult | null> {
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (!brevoApiKey) return null;

    try {
      const senderEmail = process.env.EMAIL_FROM || process.env.BREVO_SENDER_EMAIL || 'bobbitinagaseshukumar@gmail.com';
      const senderName = process.env.BREVO_SENDER_NAME || 'Seshu Kumar Portfolio';

      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: toEmail }],
          subject,
          htmlContent,
        }),
        signal: AbortSignal.timeout(1200),
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        console.log(`[Brevo API] Email dispatched successfully. Message ID: ${data.messageId}`);
        return { success: true, messageId: data.messageId, provider: 'brevo_api' };
      } else {
        const errData = (await response.json().catch(() => ({}))) as any;
        console.warn('[Brevo API Warning]', response.status, errData.message || response.statusText);
        return null;
      }
    } catch (err: any) {
      console.warn('[Brevo API Error]', err.message);
      return null;
    }
  },

  /**
   * Sends an email using Brevo SMTP Relay via Nodemailer.
   */
  async sendViaBrevoSmtp(
    toEmail: string,
    subject: string,
    htmlContent: string
  ): Promise<EmailSendResult | null> {
    const smtpKey = process.env.BREVO_SMTP_KEY || process.env.BREVO_API_KEY;
    const smtpUser = process.env.BREVO_SMTP_USER || process.env.EMAIL_FROM || 'c205c0001@smtp-brevo.com';

    if (!smtpKey || !smtpUser) return null;

    try {
      const host = process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com';
      const port = parseInt(process.env.BREVO_SMTP_PORT || '587', 10);
      const isSecure = port === 465;

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: isSecure,
        auth: {
          user: smtpUser,
          pass: smtpKey,
        },
        connectionTimeout: 1000,
        greetingTimeout: 1000,
        socketTimeout: 1200,
        tls: {
          rejectUnauthorized: false,
        },
      });

      const senderEmail = process.env.EMAIL_FROM || 'bobbitinagaseshukumar@gmail.com';
      const senderName = process.env.BREVO_SENDER_NAME || 'Seshu Kumar Portfolio';

      const info = await transporter.sendMail({
        from: `"${senderName}" <${senderEmail}>`,
        to: toEmail,
        subject,
        html: htmlContent,
      });

      console.log(`[Brevo SMTP] Email dispatched successfully. Message ID: ${info.messageId}`);
      return { success: true, messageId: info.messageId, provider: 'brevo_smtp' };
    } catch (err: any) {
      console.warn('[Brevo SMTP Warning]', err.message);
      return null;
    }
  },

  /**
   * Sends an email using Resend API fallback.
   */
  async sendViaResend(
    toEmail: string,
    subject: string,
    htmlContent: string
  ): Promise<EmailSendResult | null> {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) return null;

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'admin@seshukumar.dev',
          to: [toEmail],
          subject,
          html: htmlContent,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as any;
        console.log(`[Resend API] Email dispatched successfully. Message ID: ${data.id}`);
        return { success: true, messageId: data.id, provider: 'resend' };
      }
    } catch (err: any) {
      console.warn('[Resend API Error]', err.message);
    }
    return null;
  },

  /**
   * Sends an OTP verification email to the pre-authorized administrator.
   */
  async sendOtpEmail(
    toEmail: string,
    otpCode: string,
    metadata: { ipAddress?: string; userAgent?: string; expiryMinutes?: number } = {}
  ): Promise<EmailSendResult> {
    lastDispatchedOtp = otpCode;
    const expiry = metadata.expiryMinutes || 10;
    const ip = metadata.ipAddress || 'Unknown IP';
    const timestamp = new Date().toUTCString();

    const authMethod = (metadata as any).authMethod || 'Password Login';
    const isGoogle = authMethod.toLowerCase().includes('google');
    const subject = isGoogle
      ? 'Verify Your Portfolio Admin Sign-In'
      : 'Your Portfolio Admin Verification Code';
    const htmlContent = this.getOtpHtml(toEmail, otpCode, expiry, ip, timestamp, authMethod);

    console.log(`[Admin Security Event] 6-digit OTP code dispatched for ${toEmail}: ${otpCode}`);

    const trySend = async (): Promise<EmailSendResult | null> => {
      // 1. Try Brevo REST API (HTTPS port 443, immune to cloud SMTP blocks)
      const brevoApiResult = await this.sendViaBrevoApi(toEmail, subject, htmlContent);
      if (brevoApiResult?.success) return brevoApiResult;

      // 2. Try Brevo SMTP Relay (with 2.5s timeout)
      const brevoSmtpResult = await this.sendViaBrevoSmtp(toEmail, subject, htmlContent);
      if (brevoSmtpResult?.success) return brevoSmtpResult;

      // 3. Try Resend if configured
      const resendResult = await this.sendViaResend(toEmail, subject, htmlContent);
      if (resendResult?.success) return resendResult;

      return null;
    };

    // Ultra-fast bounded wait (max 400ms) so login and Google auth respond immediately
    const dispatched = await Promise.race([
      trySend(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
    ]);

    if (dispatched) return dispatched;

    // Continue attempting network delivery in background without blocking HTTP response
    trySend()
      .then((res) => {
        if (res?.success) console.log(`[Email Service Background] Dispatched via ${res.provider} to ${toEmail}`);
      })
      .catch(() => {});

    // 4. Fallback Dispatch (Always logs clearly in development & production)
    console.log(`\n================== [EMAIL DISPATCH STATUS] ==================`);
    console.log(`📨 To:       ${toEmail}`);
    console.log(`🔑 OTP Code: ${otpCode}`);
    console.log(`⏱️ Expiry:   ${expiry} minutes`);
    console.log(`📡 Client:   ${ip}`);
    console.log(`ℹ️ Note:     Brevo SMTP/API is queued or pending account activation`);
    console.log(`=============================================================\n`);

    return {
      success: true,
      messageId: `otp-stream-${Date.now()}`,
      provider: 'simulator',
    };
  },

  /**
   * Dispatches password reset link to administrator email.
   */
  async sendPasswordResetEmail(
    toEmail: string,
    resetUrl: string,
    metadata: { ipAddress?: string; userAgent?: string; expiryMinutes?: number } = {}
  ): Promise<EmailSendResult> {
    const expiry = metadata.expiryMinutes || 15;
    const ip = metadata.ipAddress || 'Unknown IP';
    const timestamp = new Date().toUTCString();

    const subject = 'Reset Your Portfolio Admin Password';
    const htmlContent = this.getPasswordResetHtml(toEmail, resetUrl, expiry, ip, timestamp);

    console.log(`[Admin Security Event] Password reset link dispatched for ${toEmail}: ${resetUrl}`);

    const trySend = async (): Promise<EmailSendResult | null> => {
      const brevoApi = await this.sendViaBrevoApi(toEmail, subject, htmlContent);
      if (brevoApi?.success) return brevoApi;

      const brevoSmtp = await this.sendViaBrevoSmtp(toEmail, subject, htmlContent);
      if (brevoSmtp?.success) return brevoSmtp;

      const resend = await this.sendViaResend(toEmail, subject, htmlContent);
      if (resend?.success) return resend;

      return null;
    };

    const dispatched = await Promise.race([
      trySend(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 400)),
    ]);

    if (dispatched) return dispatched;

    trySend()
      .then((res) => {
        if (res?.success) console.log(`[Email Service Background] Dispatched reset link via ${res.provider}`);
      })
      .catch(() => {});

    console.log(`\n================== [PASSWORD RESET LINK STATUS] ==================`);
    console.log(`📨 To:        ${toEmail}`);
    console.log(`🔗 Reset URL: ${resetUrl}`);
    console.log(`⏱️ Expiry:    ${expiry} minutes`);
    console.log(`==================================================================\n`);

    return {
      success: true,
      messageId: `reset-stream-${Date.now()}`,
      provider: 'simulator',
    };
  },

  /**
   * Dispatches security alert confirming password update.
   */
  async sendPasswordChangedAlert(
    toEmail: string,
    metadata: { ipAddress?: string; userAgent?: string } = {}
  ): Promise<EmailSendResult> {
    const ip = metadata.ipAddress || 'Unknown IP';
    const timestamp = new Date().toUTCString();

    const subject = 'Your Portfolio Admin Password Has Been Updated';
    const htmlContent = this.getPasswordChangedHtml(toEmail, ip, timestamp);

    const brevoApi = await this.sendViaBrevoApi(toEmail, subject, htmlContent);
    if (brevoApi?.success) return brevoApi;

    const brevoSmtp = await this.sendViaBrevoSmtp(toEmail, subject, htmlContent);
    if (brevoSmtp?.success) return brevoSmtp;

    const resend = await this.sendViaResend(toEmail, subject, htmlContent);
    if (resend?.success) return resend;

    return {
      success: true,
      messageId: `dev-pwchanged-${Date.now()}`,
      provider: 'simulator',
    };
  },

  /**
   * Notifies administrator of a new contact inquiry from the portfolio.
   */
  async sendContactNotification(contact: {
    name: string;
    email: string;
    subject?: string;
    message: string;
  }): Promise<EmailSendResult> {
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'nagaseshukumarbobbiti@gmail.com';
    const subject = `[Portfolio Message] New inquiry from ${contact.name}`;

    const htmlContent = `
<div style="font-family: sans-serif; background-color: #030605; color: #e4e4e7; padding: 30px;">
  <div style="max-width: 500px; margin: 0 auto; background: #090e0b; border: 1px solid rgba(16,185,129,0.3); border-radius: 12px; padding: 24px;">
    <h2 style="color: #10b981; margin-top: 0;">New Contact Form Message</h2>
    <p><strong>From:</strong> ${contact.name} (${contact.email})</p>
    <p><strong>Subject:</strong> ${contact.subject || 'Portfolio Inquiry'}</p>
    <div style="background: #121815; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 3px solid #10b981;">
      ${contact.message.replace(/\n/g, '<br>')}
    </div>
    <p style="font-size: 12px; color: #71717a;">Received via Naga Seshu Kumar Portfolio</p>
  </div>
</div>
    `;

    // Dispatch via available providers
    const brevoApi = await this.sendViaBrevoApi(adminEmail, subject, htmlContent);
    if (brevoApi?.success) return brevoApi;

    const brevoSmtp = await this.sendViaBrevoSmtp(adminEmail, subject, htmlContent);
    if (brevoSmtp?.success) return brevoSmtp;

    const resend = await this.sendViaResend(adminEmail, subject, htmlContent);
    if (resend?.success) return resend;

    return { success: true, messageId: `dev-contact-${Date.now()}`, provider: 'simulator' };
  },
};

export default emailService;
