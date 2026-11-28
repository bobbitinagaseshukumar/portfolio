# Authentication Security & Defense Mechanisms

This document outlines the defense-in-depth mechanisms engineered to secure the administrative access layer against malicious attacks.

---

## 1. Timing-Safe Comparisons (Side-Channel Attack Mitigation)

Standard JavaScript string equality comparisons (`a === b`) perform early exits on the first mismatched character. Attackers can measure response time variations to deduce characters of sensitive tokens or hashes one by one.

To eliminate this vulnerability, the system enforces constant-time comparison via Node.js's native `crypto.timingSafeEqual`:

```typescript
timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');

  if (bufA.length !== bufB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}
```

---

## 2. Brute-Force & Credential Stuffing Defenses

1. **Attempt Throttling:**
   - Every OTP transaction tracks `attempts`.
   - A maximum of **5 failed attempts** is permitted.
   - Upon the 5th failure, the transaction is destroyed, and the event `OTP_MAX_ATTEMPTS_EXCEEDED` is recorded in the audit trail.
2. **Account Enumeration Protection:**
   - Invalid emails and incorrect passwords return identical error responses (`401 Unauthorized: Invalid credentials or unauthorized account.`).
   - Response timing is normalized to prevent timing-based user existence probing.
3. **Resend Cooldown:**
   - A strict **60-second cooldown** is enforced on OTP re-dispatch.
   - Rapid-fire calls return `429 Too Many Requests`.

---

## 3. Replay Attack Prevention

- **Single-Use OTP:** Immediately upon successful verification, `activeOtpTransactions.delete(transactionId)` is called. Any secondary attempt to use the same code returns an invalid transaction error.
- **Short Lifespan:** Codes automatically expire 10 minutes from generation.

---

## 4. Multi-Tier Rate Limiting

Rate limiting is applied at both network and application layers:

- **General API Limiter:** 300 requests per 15-minute window per IP.
- **Sensitive Action Limiter:** 15 requests per 1-hour window per IP (applied to `/api/v1/auth/login`, `/verify-otp`, `/resend-otp`, `/google`, and `/contact`).
- **Test Mode Intelligence:** In testing suites, limits are automatically relaxed so automated tests can execute without false IP bans.

---

## 5. Security Audit Logging

All security-sensitive operations are recorded in `admin_audit_logs`:

| Action Code | Description |
| :--- | :--- |
| `UNAUTHORIZED_LOGIN_ATTEMPT` | Login attempted with an email not on the allowlist |
| `LOGIN_PASSWORD_FAILED` | Authorized administrator entered an incorrect password |
| `OTP_DISPATCHED` | New 6-digit OTP code generated and mailed |
| `OTP_VERIFICATION_FAILED` | Incorrect OTP code entered |
| `OTP_MAX_ATTEMPTS_EXCEEDED` | Transaction locked and destroyed after 5 failed tries |
| `OTP_RESENT` | New OTP dispatched after cooldown expiry |
| `LOGIN_SUCCESS_OTP` | Successful authentication via Email OTP |
| `LOGIN_SUCCESS_GOOGLE` | Successful authentication via Google OAuth |
| `LOGOUT` | Session invalidated and revoked |

Each log entry records `admin_id`, `action`, `resource_type`, `ip_address`, `user_agent`, `details` (JSON), and `timestamp`.
