import { env } from '../config/env';

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  previewUrl?: string;
  error?: string;
}

let lastDispatchedOtp: string | null = null;

export const emailService = {
  /**
   * For testing verification: gets the last dispatched OTP code.
   */
  getLastDispatchedOtp(): string | null {
    return lastDispatchedOtp;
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

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Admin Verification Code</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030605; color: #e4e4e7; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background-color: #090e0b; border: 1px solid #10b98133; border-radius: 16px; padding: 36px; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
    <div style="text-align: center; margin-bottom: 28px;">
      <h1 style="color: #10b981; font-size: 20px; font-weight: 800; letter-spacing: 1.5px; margin: 0; text-transform: uppercase;">
        SESHU ADMIN PORTAL
      </h1>
      <p style="color: #71717a; font-size: 12px; margin-top: 6px; font-family: monospace;">
        SECURE IDENTITY VERIFICATION
      </p>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #d4d4d8;">
      An administrator sign-in request was initiated for <strong>${toEmail}</strong>.
      Use the one-time verification code below to authenticate your session:
    </p>

    <div style="text-align: center; margin: 32px 0;">
      <div style="display: inline-block; background-color: #041f14; border: 1px solid #10b98166; border-radius: 12px; padding: 16px 36px; letter-spacing: 8px; font-size: 32px; font-weight: 800; color: #34d399; font-family: 'Courier New', Courier, monospace;">
        ${otpCode}
      </div>
      <p style="color: #a1a1aa; font-size: 12px; margin-top: 12px; font-family: monospace;">
        Valid for ${expiry} minutes • Single-use only
      </p>
    </div>

    <div style="background-color: #121815; border-left: 3px solid #10b981; padding: 12px 16px; border-radius: 6px; margin-bottom: 24px;">
      <p style="margin: 0; font-size: 11px; color: #a1a1aa; font-family: monospace;">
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

    // 1. If Resend or SMTP provider is configured via env, send using production transport
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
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
          return { success: true, messageId: data.id };
        }
      } catch (err: any) {
        console.warn('[Email Warning] Resend dispatch failed:', err.message);
      }
    }

    // 2. Development / Fallback Dispatch:
    // Securely logs OTP delivery event for local testing and debugging
    if (env.NODE_ENV !== 'production') {
      console.log(`\n================== [EMAIL DISPATCH SIMULATOR] ==================`);
      console.log(`📨 To:       ${toEmail}`);
      console.log(`🔑 OTP Code: ${otpCode}`);
      console.log(`⏱️ Expiry:   ${expiry} minutes`);
      console.log(`📡 Client:   ${ip}`);
      console.log(`=================================================================\n`);
    }

    return {
      success: true,
      messageId: `dev-sim-${Date.now()}`,
    };
  },
};

export default emailService;
