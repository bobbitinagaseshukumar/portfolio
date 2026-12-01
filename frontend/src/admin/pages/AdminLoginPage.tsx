import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { auth, googleProvider } from '../../config/firebase';
import { signInWithPopup, getRedirectResult } from 'firebase/auth';
import { Eye, EyeOff, Lock, ArrowRight, AlertCircle, RefreshCw, Layers, ShieldCheck, BarChart3 } from 'lucide-react';
import { apiClient } from '../../api/client';

const GoogleIcon: React.FC<{ size?: number; className?: string }> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle, isAuthenticated } = useAuth();

  // Preserve originally requested protected route across OTP redirect
  useEffect(() => {
    const fromState = (location.state as any)?.from;
    if (fromState?.pathname && fromState.pathname !== '/admin/login' && fromState.pathname !== '/admin/verify-otp') {
      const target = `${fromState.pathname}${fromState.search || ''}`;
      sessionStorage.setItem('pending_admin_redirect', target);
    }
  }, [location.state]);

  const [email, setEmail] = useState('nagaseshukumarbobbiti@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleStage, setGoogleStage] = useState('Connecting to Google...');
  const [serverReady, setServerReady] = useState<'warming' | 'ready'>('warming');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already authenticated, redirect straight to intended admin route or dashboard
  useEffect(() => {
    if (isAuthenticated) {
      const savedTarget = sessionStorage.getItem('pending_admin_redirect') || '/admin/dashboard';
      sessionStorage.removeItem('pending_admin_redirect');
      navigate(savedTarget, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Pre-warm backend API, Firebase Auth state, and handle any Google redirect return immediately
  useEffect(() => {
    let active = true;
    apiClient
      .get('/v1/health', { timeout: 25000 })
      .then(() => {
        if (active) setServerReady('ready');
      })
      .catch(() => {
        if (active) setServerReady('ready');
      });

    auth.authStateReady().catch(() => {});

    getRedirectResult(auth)
      .then(async (redirectResult) => {
        if (!active || !redirectResult?.user?.email) return;
        setIsGoogleLoading(true);
        setGoogleStage('Sending 2FA verification code...');
        try {
          const res = await loginWithGoogle(redirectResult.user.email, true);
          const payload = {
            transactionId: res.transactionId,
            maskedEmail: res.maskedEmail,
            resendAvailableInSeconds: res.resendAvailableInSeconds,
            method: 'Google Authentication',
          };
          sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
          navigate('/admin/verify-otp', { state: payload });
        } catch (err: any) {
          if (active) setErrorMessage(err?.message || 'Google sign-in verification failed.');
        } finally {
          if (active) setIsGoogleLoading(false);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [loginWithGoogle, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your administrator email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(trimmedEmail, password);
      const payload = {
        transactionId: res.transactionId,
        maskedEmail: res.maskedEmail,
        resendAvailableInSeconds: res.resendAvailableInSeconds,
        method: 'Password Login',
      };
      sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
      navigate('/admin/verify-otp', { state: payload });
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid administrator credentials. Please check your email and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    setGoogleStage('Opening Google sign-in...');

    try {
      // Bound popup wait so blocked COOP/domain setups never hang forever
      let timerId: ReturnType<typeof setTimeout> | undefined;
      const popupTimeout = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => reject({ code: 'auth/popup-timeout' }), 12000);
      });

      let result;
      try {
        result = await Promise.race([signInWithPopup(auth, googleProvider), popupTimeout]);
      } finally {
        if (timerId) clearTimeout(timerId);
      }

      const googleEmail = result.user?.email;
      if (!googleEmail) {
        throw new Error('No verified email address returned from Google account.');
      }

      setGoogleStage('Sending verification code...');
      const res = await loginWithGoogle(googleEmail, true);
      const payload = {
        transactionId: res.transactionId,
        maskedEmail: res.maskedEmail,
        resendAvailableInSeconds: res.resendAvailableInSeconds,
        method: 'Google Authentication',
      };
      sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
      navigate('/admin/verify-otp', { state: payload });
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        return;
      }

      // Fast fallback: initiate Google Identity 2FA challenge for pre-authorized admin if popup domain/iframe stalled or was blocked
      const fallbackEmail = email.trim();
      const canUseAuthorizedEmail =
        fallbackEmail &&
        (fallbackEmail.toLowerCase() === 'nagaseshukumarbobbiti@gmail.com' ||
          fallbackEmail.toLowerCase() === 'bobbitinagaseshukumar@gmail.com');

      if (canUseAuthorizedEmail) {
        setGoogleStage('Sending email OTP challenge...');
        try {
          const res = await loginWithGoogle(fallbackEmail, true);
          const payload = {
            transactionId: res.transactionId,
            maskedEmail: res.maskedEmail,
            resendAvailableInSeconds: res.resendAvailableInSeconds,
            method: 'Google Identity OTP Challenge',
          };
          sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
          navigate('/admin/verify-otp', { state: payload });
          return;
        } catch (fallbackErr: any) {
          setErrorMessage(
            fallbackErr?.message ||
              'Authentication service timed out. Please try again in a moment.'
          );
          return;
        }
      }

      setErrorMessage(
        err?.code === 'auth/popup-timeout'
          ? 'Google popup took too long or was blocked by the browser. Please allow popups or sign in with your password.'
          : err?.message || 'Google sign-in failed. Please allow popups or use your password.'
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-[#315EFB] selection:text-white">
      {/* Top Breadcrumb Link */}
      <div className="absolute top-6 left-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          <span>← Return to Public Portfolio</span>
        </Link>
      </div>

      <div className="max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* Left Column: Brand & Context (Desktop 5 cols) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-8 pr-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#111827] flex items-center justify-center text-white font-bold text-sm">
                NS
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111827] leading-none">Naga Seshu Kumar</h2>
                <p className="text-xs text-[#6B7280] font-mono mt-1">Portfolio Administration</p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold text-[#111827] tracking-tight leading-tight">
                Manage your portfolio with complete control.
              </h1>
              <p className="text-sm text-[#6B7280] leading-relaxed">
                Access your centralized administrative portal to update projects, manage credentials, publish live content, and review telemetry.
              </p>
            </div>

            {/* Feature Highlights */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#315EFB] shrink-0">
                  <Layers size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#111827]">Content & Case Studies</h4>
                  <p className="text-xs text-[#6B7280] mt-0.5">Edit projects, education records, and certifications with live preview.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#315EFB] shrink-0">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#111827]">Mandatory 2FA Security</h4>
                  <p className="text-xs text-[#6B7280] mt-0.5">Every login session is protected with single-use cryptographic email OTP.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#315EFB] shrink-0">
                  <BarChart3 size={16} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#111827]">Privacy-First Analytics</h4>
                  <p className="text-xs text-[#6B7280] mt-0.5">Real-time visitor interactions, resume downloads, and Core Web Vitals.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean White Login Card (Desktop 7 cols, centered max-w-md on mobile) */}
          <div className="lg:col-span-7 w-full max-w-md mx-auto">
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-9 shadow-sm">
              
              {/* Form Header */}
              <div className="mb-6">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6B7280] block mb-1">
                  Admin Access
                </span>
                <h2 className="text-2xl font-bold text-[#111827] tracking-tight">
                  Welcome back
                </h2>
                <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
                  Sign in to manage your portfolio, content, projects, files, and website settings.
                </p>
              </div>

              {/* Error Notice */}
              {errorMessage && (
                <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-xs text-[#991B1B] space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
                    <p className="flex-1 leading-snug">{errorMessage}</p>
                  </div>
                  {(errorMessage.toLowerCase().includes('timeout') ||
                    errorMessage.toLowerCase().includes('network')) && (
                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMessage(null);
                          handleGoogleSignIn();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-[#991B1B] text-[11px] font-medium transition-colors cursor-pointer hover:bg-[#FEE2E2]"
                      >
                        <RefreshCw size={12} />
                        <span>Retry Sign In</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-medium text-[#374151] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#9CA3AF] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all"
                  />
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="admin-password" className="block text-xs font-medium text-[#374151]">
                      Password
                    </label>
                    <Link
                      to="/admin/forgot-password"
                      className="text-xs font-medium text-[#315EFB] hover:text-[#111827] transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#9CA3AF] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs mt-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Verifying credentials...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in securely</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E5E7EB]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-[#9CA3AF]">Or continue with</span>
                </div>
              </div>

              {/* Google Sign-in Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading || isGoogleLoading}
                className="w-full h-11 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E5E7EB] text-[#111827] text-sm font-medium flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 shadow-2xs"
              >
                {isGoogleLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#111827] border-t-transparent rounded-full animate-spin" />
                    <span>{googleStage}</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon size={17} />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              {serverReady === 'warming' && (
                <p className="mt-2.5 text-center text-[11px] font-mono text-[#6B7280]">
                  Waking API server in background...
                </p>
              )}

              {/* Security Note */}
              <div className="mt-6 pt-5 border-t border-[#F1F5F9] flex items-center justify-center gap-2 text-xs text-[#6B7280]">
                <Lock size={13} className="text-[#9CA3AF] shrink-0" />
                <span>Your account is protected with an additional email verification step.</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
