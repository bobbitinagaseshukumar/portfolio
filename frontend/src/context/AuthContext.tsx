import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, type AdminUser, type LoginInitiateResponse, type VerifyOtpResponse } from '../services/authService';

interface AuthContextType {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginInitiateResponse>;
  verifyOtp: (transactionId: string, otpCode: string) => Promise<VerifyOtpResponse>;
  resendOtp: (transactionId: string) => Promise<{ transactionId: string; resendAvailableInSeconds: number }>;
  loginWithGoogle: (email: string, emailVerified?: boolean) => Promise<LoginInitiateResponse & { requiresOtp: true }>;
  forgotPassword: (email: string) => Promise<{ message: string }>;
  resetPassword: (token: string, newPassword: string, confirmPassword: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(() => authService.getStoredAdmin());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore and verify active session on initial mount
  useEffect(() => {
    let isMounted = true;

    authService.getCurrentAdmin().then((verifiedAdmin) => {
      if (isMounted) {
        setAdmin(verifiedAdmin);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    return authService.initiateLogin(email, password);
  }, []);

  const verifyOtp = useCallback(async (transactionId: string, otpCode: string) => {
    const res = await authService.verifyOtp(transactionId, otpCode);
    setAdmin(res.admin);
    return res;
  }, []);

  const resendOtp = useCallback(async (transactionId: string) => {
    return authService.resendOtp(transactionId);
  }, []);

  const loginWithGoogle = useCallback(async (email: string, emailVerified: boolean = true) => {
    return authService.loginWithGoogle(email, emailVerified);
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    return authService.forgotPassword(email);
  }, []);

  const resetPassword = useCallback(async (token: string, newPassword: string, confirmPassword: string) => {
    return authService.resetPassword(token, newPassword, confirmPassword);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: !!admin && admin.isActive,
        isLoading,
        login,
        verifyOtp,
        resendOtp,
        loginWithGoogle,
        forgotPassword,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
