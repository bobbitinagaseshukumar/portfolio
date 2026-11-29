import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { auth, googleProvider } from '../../config/firebase';
import { signInWithPopup } from 'firebase/auth';
import { Shield, Eye, EyeOff, Lock, Mail, ArrowRight, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { apiClient } from '../../api/client';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('nagaseshukumarbobbiti@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already authenticated, redirect straight to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Pre-warm the backend on page load so Render cold start is resolved before user interaction
  useEffect(() => {
    apiClient.get('/v1/health').catch(() => {});
  }, []);

  // Track if request is taking time due to cold start
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isLoading || isGoogleLoading) {
      timer = setTimeout(() => {
        setIsWakingUp(true);
      }, 3500);
    } else {
      setIsWakingUp(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading, isGoogleLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your administrator email and passcode.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(trimmedEmail, password);
      // Store transaction context in session for verification
      const payload = {
        transactionId: res.transactionId,
        maskedEmail: res.maskedEmail,
        resendAvailableInSeconds: res.resendAvailableInSeconds,
        method: 'Password Login',
      };
      sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
      navigate('/admin/verify-otp', {
        state: payload,
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid administrator credentials. Please check your email and passcode.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      // 1. Firebase Google Single Sign-On
      const result = await signInWithPopup(auth, googleProvider);
      const googleEmail = result.user?.email;

      if (!googleEmail) {
        throw new Error('No verified email address returned from Google account.');
      }

      // 2. Request backend 2FA OTP verification challenge
      const res = await loginWithGoogle(googleEmail, true);
      const payload = {
        transactionId: res.transactionId,
        maskedEmail: res.maskedEmail,
        resendAvailableInSeconds: res.resendAvailableInSeconds,
        method: 'Firebase Google Single Sign-On',
      };
      sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
      navigate('/admin/verify-otp', { state: payload });
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // User voluntarily dismissed popup
        return;
      }
      console.warn('Google Authentication note:', err);
      // Fallback: If Firebase Google Auth popup encounters network or configuration restriction,
      // allow requesting the direct email OTP challenge for the registered administrator.
      try {
        const fallbackEmail = email.trim() || 'bobbitinagaseshukumar@gmail.com';
        const res = await loginWithGoogle(fallbackEmail, true);
        const payload = {
          transactionId: res.transactionId,
          maskedEmail: res.maskedEmail,
          resendAvailableInSeconds: res.resendAvailableInSeconds,
          method: 'Google Identity OTP Challenge',
        };
        sessionStorage.setItem('pending_otp_transaction', JSON.stringify(payload));
        navigate('/admin/verify-otp', { state: payload });
      } catch (fallbackErr: any) {
        setErrorMessage(
          fallbackErr.message ||
            'Google administrator identity verification failed. Please check credentials or use passcode.'
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040706] text-zinc-100 flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-zinc-900 border border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/5 mb-4">
            <Shield size={32} />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            <span>SESHU ADMIN PORTAL</span>
            <Sparkles size={18} className="text-emerald-400" />
          </h1>
          <p className="mt-2 text-xs font-mono text-zinc-400">
            Secure Administrator Authentication & Content Management
          </p>
        </div>

        {/* Card Container */}
        <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {isWakingUp && (
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-center gap-3 text-xs font-mono text-amber-300 animate-pulse">
              <RefreshCw size={16} className="text-amber-400 shrink-0 animate-spin" />
              <p className="flex-1 leading-snug">
                Backend server is waking up from hibernation (Render cold start)... Please hold on.
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-2 text-xs font-mono text-rose-300">
              <div className="flex items-start gap-3">
                <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                <p className="flex-1 leading-snug">{errorMessage}</p>
              </div>
              {(errorMessage.toLowerCase().includes('timeout') ||
                errorMessage.toLowerCase().includes('render') ||
                errorMessage.toLowerCase().includes('hibernation') ||
                errorMessage.toLowerCase().includes('network')) && (
                <div className="pt-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      handleGoogleSignIn();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono transition-colors cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>Retry Sign In (Server is Awake)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium font-mono text-zinc-300">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@seshukumar.dev"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium font-mono text-zinc-300">
                  Password / Passcode
                </label>
                <Link
                  to="/admin/forgot-password"
                  className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator passcode"
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>DISPATCHING OTP...</span>
                </>
              ) : (
                <>
                  <span>CONTINUE WITH EMAIL OTP</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-zinc-800 w-full" />
            <span className="bg-zinc-950 px-3 text-[11px] font-mono uppercase text-zinc-500 shrink-0">
              OR SINGLE-CLICK
            </span>
            <div className="border-t border-zinc-800 w-full" />
          </div>

          {/* Firebase Google Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading || isGoogleLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-white text-xs font-semibold font-mono flex items-center justify-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGoogleLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>Sign in with Google</span>
          </button>

          {/* Footer Back Link */}
          <div className="pt-2 text-center">
            <Link
              to="/"
              className="text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors"
            >
              ← Back to Live Portfolio
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <p className="mt-6 text-center text-[11px] font-mono text-zinc-600">
          Protected by 256-Bit Cryptographic Session Tokens & Email OTP • Allowlist Enforced
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
