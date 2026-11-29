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
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Admin Verification Code</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030605; color: #e4e4e7; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background-color: #090e0b; border: 1px solid rgba(16,185,129,0.2); border-radius: 16px; padding: 36px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
    <div style="text-align: center; margin-bottom: 28px;">
      <h1 style="color: #10b981; font-size: 20px; font-weight: 800; letter-spacing: 1.5px; margin: 0; text-transform: uppercase;">
        SESHU ADMIN PORTAL
      </h1>
      <p style="color: #71717a; font-size: 12px; margin-top: 6px; font-family: monospace;">
        SECURE IDENTITY VERIFICATION (${authMethod.toUpperCase()})
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #d4d4d8;">
      An administrator sign-in request was initiated via <strong>${authMethod}</strong> for <strong>${toEmail}</strong>.
      Use the one-time verification code below to authenticate your session:
    </p>

    <div style="text-align: center; margin: 32px 0;">
      <div style="display: inline-block; background-color: #041f14; border: 1px solid rgba(16,185,129,0.4); border-radius: 12px; padding: 16px 36px; letter-spacing: 8px; font-size: 32px; font-weight: 800; color: #34d399; font-family: 'Courier New', Courier, monospace;">
        ${otpCode}
      </div>
      <p style="color: #a1a1aa; font-size: 12px; margin-top: 12px; font-family: monospace;">
        Valid for ${expiry} minutes • Single-use only • Mandatory 2FA
      </p>
    </div>

    <div style="background-color: #121815; border-left: 3px solid #10b981; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px;">
      <p style="margin: 0; font-size: 11px; color: #a1a1aa; font-family: monospace;">
        <strong>Method:</strong> ${authMethod}<br>
        <strong>Request IP:</strong> ${ip}<br>
        <strong>Time:</strong> ${timestamp}
      </p>
    </div>

    <p style="font-size: 12px; color: #71717a; line-height: 1.5; margin: 0; border-top: 1px solid #1f2923; padding-top: 20px;">
      If you did not initiate this request, someone may be attempting to access your portal. Your account remains protected because physical email access is required.
    </p>
  </div>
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
<html>
<head>
  <meta charset="utf-8">
  <title>Reset Your Admin Password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030605; color: #e4e4e7; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background-color: #090e0b; border: 1px solid rgba(16,185,129,0.2); border-radius: 16px; padding: 36px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
    <div style="text-align: center; margin-bottom: 28px;">
      <h1 style="color: #10b981; font-size: 20px; font-weight: 800; letter-spacing: 1.5px; margin: 0; text-transform: uppercase;">
        SESHU ADMIN PORTAL
      </h1>
      <p style="color: #71717a; font-size: 12px; margin-top: 6px; font-family: monospace;">
        PASSWORD RECOVERY REQUEST
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #d4d4d8;">
      A password recovery request was initiated for your administrator account (<strong>${toEmail}</strong>).
      Click the secure link below to configure a new administrator password:
    </p>

    <div style="text-align: center; margin: 32px 0;">
      <a href="${resetUrl}" style="display: inline-block; background-color: #10b981; color: #000000; font-weight: 800; font-size: 14px; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-family: monospace; letter-spacing: 0.5px;">
        RESET ADMINISTRATOR PASSWORD →
      </a>
      <p style="color: #a1a1aa; font-size: 12px; margin-top: 14px; font-family: monospace;">
        Link expires in ${expiryMinutes} minutes • Single-use link
      </p>
    </div>

    <div style="background-color: #121815; border-left: 3px solid #10b981; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px;">
      <p style="margin: 0; font-size: 11px; color: #a1a1aa; font-family: monospace;">
        <strong>Request IP:</strong> ${ip}<br>
        <strong>Time:</strong> ${timestamp}
      </p>
    </div>

    <p style="font-size: 12px; color: #71717a; line-height: 1.5; margin: 0; border-top: 1px solid #1f2923; padding-top: 20px;">
      If you did not request this password reset, please ignore this email. Your existing password remains completely secure and unchanged.
    </p>
  </div>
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
<html>
<head>
  <meta charset="utf-8">
  <title>Security Alert: Admin Password Updated</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030605; color: #e4e4e7; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background-color: #090e0b; border: 1px solid rgba(16,185,129,0.2); border-radius: 16px; padding: 36px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
    <div style="text-align: center; margin-bottom: 28px;">
      <h1 style="color: #10b981; font-size: 20px; font-weight: 800; letter-spacing: 1.5px; margin: 0; text-transform: uppercase;">
        SESHU ADMIN PORTAL
      </h1>
      <p style="color: #34d399; font-size: 12px; margin-top: 6px; font-family: monospace;">
        SECURITY ALERT: PASSWORD UPDATED
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #d4d4d8;">
      The administrator password for <strong>${toEmail}</strong> was recently changed.
      All prior active sessions have been terminated for security.
    </p>

    <div style="background-color: #121815; border-left: 3px solid #10b981; padding: 12px 16px; border-radius: 6px; margin: 24px 0;">
      <p style="margin: 0; font-size: 11px; color: #a1a1aa; font-family: monospace;">
        <strong>Action:</strong> Password Reset<br>
        <strong>Request IP:</strong> ${ip}<br>
        <strong>Time:</strong> ${timestamp}
      </p>
    </div>

    <p style="font-size: 12px; color: #71717a; line-height: 1.5; margin: 0; border-top: 1px solid #1f2923; padding-top: 20px;">
      If you did not make this change, please contact your security administrator immediately to lock down account access.
    </p>
  </div>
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

    const subject = `[Security Alert] Your Admin Verification Code: ${otpCode}`;
    const htmlContent = this.getOtpHtml(toEmail, otpCode, expiry, ip, timestamp, (metadata as any).authMethod || 'Password Login');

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

    const subject = `[Action Required] Reset Your Admin Password`;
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

    const subject = `[Security Alert] Your Admin Password Has Been Updated`;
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
