# Email OTP Verification Setup Guide

This guide describes how the two-factor 6-digit cryptographic Email One-Time Password (OTP) system is configured, styled, and operated.

---

## 1. How Email OTP Operates

Every password-based login triggers an email verification step:
1. **6-Digit Cryptographic Code:** Generated via Node.js `crypto.randomInt(100000, 1000000)`.
2. **Hash-Only Persistence:** The raw code is dispatched to the user's inbox; only its SHA-256 hash is recorded in the database or server cache.
3. **Lifespan:** The code expires in **10 minutes**.
4. **Cooldown:** A strict **60-second cooldown** prevents spamming code requests.
5. **Brute-Force Guard:** Maximum **5 validation attempts** per transaction. Upon the 5th failed attempt, the transaction is immediately invalidated and destroyed.
6. **Replay Attack Defense:** Immediately upon successful verification, the transaction is deleted from active storage.

---

## 2. Email Provider Configuration

### Option A: Resend API (Recommended Cloud Provider)

To enable live email dispatch using [Resend](https://resend.com):

1. Sign up for a free Resend account and verify your domain.
2. Add your API key to `.env` in the backend:
   ```env
   RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxx"
   EMAIL_FROM="Seshu Portfolio <admin@yourdomain.com>"
   ```
3. The server will automatically detect `RESEND_API_KEY` and dispatch production emails via `https://api.resend.com/emails`.

### Option B: Development & Testing Simulator

In local development or test mode (`NODE_ENV !== 'production'`), if no cloud API key is configured, `emailService` automatically falls back to the **Secure Console Simulator**:

```
================== [EMAIL DISPATCH SIMULATOR] ==================
📨 To:       nagaseshukumarbobbiti@gmail.com
🔑 OTP Code: 839201
⏱️ Expiry:   10 minutes
📡 Client:   127.0.0.1
=================================================================
```

This allows full end-to-end testing of the complete two-factor flow without requiring an active external mail service.

---

## 3. Email Template Specifications

The verification email template is crafted with responsive inline CSS matching the portfolio's cyberpunk/emerald aesthetic:

- **Theme:** Dark Mode (`#030605` background, `#090e0b` card).
- **Accents:** Neon Emerald (`#10b981`, `#34d399`).
- **Code Block:** Large 32px monospace font with 8px letter-spacing.
- **Security Notice:** Displays client IP address and UTC timestamp so the administrator can detect fraudulent login attempts immediately.
