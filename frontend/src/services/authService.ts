import { apiClient, ApiError } from '../api/client';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'editor' | 'viewer';
  isActive: boolean;
}

export interface LoginInitiateResponse {
  transactionId: string;
  resendAvailableInSeconds: number;
  maskedEmail: string;
}

export interface VerifyOtpResponse {
  sessionToken: string;
  admin: AdminUser;
  expiresAt: string;
}

const TOKEN_KEY = 'portfolio_admin_token';
const ADMIN_KEY = 'portfolio_admin_user';

export const authService = {
  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  },

  setSession(token: string, admin: AdminUser): void {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
  },

  clearSession(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
  },

  getStoredAdmin(): AdminUser | null {
    const raw = sessionStorage.getItem(ADMIN_KEY) || localStorage.getItem(ADMIN_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  /**
   * Step 1: Initiate Password Login (Dispatches OTP to email)
   */
  async initiateLogin(email: string, password: string): Promise<LoginInitiateResponse> {
    const res = await apiClient.post<any>('/v1/auth/login', { email, password }, { timeout: 15000 });
    if (!res.success) {
      throw new ApiError(res.message || 'Login initiation failed');
    }
    return res.data;
  },

  /**
   * Step 2: Verify 6-digit OTP
   */
  async verifyOtp(transactionId: string, otpCode: string): Promise<VerifyOtpResponse> {
    const res = await apiClient.post<any>(
      '/v1/auth/verify-otp',
      { transactionId, otpCode },
      { timeout: 15000 }
    );

    if (!res.success) {
      throw new ApiError(res.message || 'Verification failed');
    }

    const data: VerifyOtpResponse = res.data;
    this.setSession(data.sessionToken, data.admin);
    return data;
  },

  /**
   * Resend verification OTP
   */
  async resendOtp(transactionId: string): Promise<{ transactionId: string; resendAvailableInSeconds: number }> {
    const res = await apiClient.post<any>('/v1/auth/resend-otp', { transactionId }, { timeout: 15000 });
    if (!res.success) {
      throw new ApiError(res.message || 'Resend failed');
    }
    return res.data;
  },

  /**
   * Option A: Google Login with Mandatory Second-Factor OTP
   */
  async loginWithGoogle(email: string, emailVerified: boolean = true): Promise<LoginInitiateResponse & { requiresOtp: true }> {
    const res = await apiClient.post<any>(
      '/v1/auth/google',
      { email, emailVerified },
      { timeout: 15000 }
    );

    if (!res.success) {
      throw new ApiError(res.message || 'Google authentication failed');
    }

    return res.data;
  },

  /**
   * Request password recovery link
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await apiClient.post<any>('/v1/auth/forgot-password', { email });
    if (!res.success) {
      throw new ApiError(res.message || 'Password recovery request failed');
    }
    return res.data;
  },

  /**
   * Submit new password with recovery token
   */
  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<{ success: boolean; message: string }> {
    const res = await apiClient.post<any>('/v1/auth/reset-password', {
      token,
      newPassword,
      confirmPassword,
    });
    if (!res.success) {
      throw new ApiError(res.message || 'Password reset failed');
    }
    return res.data;
  },

  /**
   * Authenticated password change (updates password_hash in database)
   */
  async changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<{ success: boolean; message: string }> {
    const token = this.getToken();
    const res = await apiClient.post<any>(
      '/v1/auth/change-password',
      {
        currentPassword,
        newPassword,
        confirmPassword,
      },
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!res.success) {
      throw new ApiError(res.message || 'Failed to change password');
    }
    return res;
  },

  /**
   * Validates active session token with backend
   */
  async getCurrentAdmin(): Promise<AdminUser | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const res = await apiClient.get<any>('/v1/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.success && res.data?.admin) {
        return res.data.admin;
      }
      this.clearSession();
      return null;
    } catch {
      this.clearSession();
      return null;
    }
  },

  /**
   * Sign out & invalidate session
   */
  async logout(): Promise<void> {
    const token = this.getToken();
    if (token) {
      try {
        await apiClient.post('/v1/auth/logout', {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    this.clearSession();
  },
};

export default authService;
