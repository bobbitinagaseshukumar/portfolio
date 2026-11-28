import crypto from 'crypto';

export const tokenService = {
  /**
   * Generates a cryptographically secure 6-digit numeric OTP.
   */
  generateOtp(): string {
    return crypto.randomInt(100000, 1000000).toString();
  },

  /**
   * Generates a secure random 256-bit hexadecimal session token.
   */
  generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  },

  /**
   * Computes a SHA-256 hash of any input string.
   */
  hash(input: string): string {
    return crypto.createHash('sha256').update(input).digest('hex');
  },

  /**
   * Constant-time comparison to prevent timing attacks.
   */
  timingSafeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');

    if (bufA.length !== bufB.length) {
      return false;
    }

    return crypto.timingSafeEqual(bufA, bufB);
  },
};

export default tokenService;
