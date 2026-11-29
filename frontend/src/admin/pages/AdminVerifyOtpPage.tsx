import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { KeyRound, ShieldCheck, ArrowRight, RefreshCw, AlertCircle, ArrowLeft, Shield } from 'lucide-react';

export const AdminVerifyOtpPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, resendOtp, isAuthenticated } = useAuth();

  // Retrieve transaction context from router state or sessionStorage
  const [transactionData] = useState<{
    transactionId: string;
    maskedEmail: string;
    resendAvailableInSeconds: number;
    method?: string;
  } | null>(() => {
    if (location.state?.transactionId) {
      return location.state;
    }
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('pending_otp_transaction');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return null;
  });

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [cooldown, setCooldown] = useState<number>(transactionData?.resendAvailableInSeconds || 60);
  const [expirySeconds, setExpirySeconds] = useState<number>(600); // 10 minutes
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // If no transaction context, redirect back to login
  useEffect(() => {
    if (!transactionData) {
      navigate('/admin/login', { replace: true });
    }
  }, [transactionData, navigate]);

  // Auto-focus first input box
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Cooldown timer (60 seconds)
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Expiration countdown (10 minutes)
  useEffect(() => {
    if (expirySeconds <= 0) return;
    const timer = setInterval(() => {
      setExpirySeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [expirySeconds]);

  const handleDigitChange = (index: number, value: string) => {
    const char = value.slice(-1); // Take the latest character
    if (char && !/^\d$/.test(char)) return; // Only numeric digits

    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);
    setErrorMessage(null);

    // Auto-advance to next box
    if (char && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit if all 6 digits are populated
    const fullCode = newDigits.join('');
    if (fullCode.length === 6 && !newDigits.includes('')) {
      submitCode(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0 && inputRefs.current[index - 1]) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasted)) {
      const chars = pasted.split('');
      setDigits(chars);
      submitCode(pasted);
    }
  };

  const submitCode = async (otpCode: string) => {
    if (!transactionData?.transactionId) return;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      await verifyOtp(transactionData.transactionId, otpCode);
      sessionStorage.removeItem('pending_otp_transaction');
      navigate('/admin/dashboard', { replace: true });
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid verification code. Please check your email.');
      // Clear inputs for re-try
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending || !transactionData?.transactionId) return;

    setIsResending(true);
    setErrorMessage(null);
    try {
      const res = await resendOtp(transactionData.transactionId);
      setCooldown(res.resendAvailableInSeconds || 60);
      setExpirySeconds(600);
      setSuccessNotice('A new verification code has been dispatched to your email.');
      setTimeout(() => setSuccessNotice(null), 5000);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-[#040706] text-zinc-100 flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-zinc-900 border border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-500/5 mb-4">
            <KeyRound size={32} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-[10px] font-mono text-emerald-400 mb-2">
            <Shield size={11} />
            <span>MANDATORY 2FA VERIFICATION</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            VERIFY SECURITY CODE
          </h1>
          <p className="mt-2 text-xs font-mono text-zinc-400">
            A 6-digit one-time passcode was dispatched to{' '}
            <span className="text-emerald-400 font-semibold">
              {transactionData?.maskedEmail || 'your email'}
            </span>
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-2 text-xs font-mono text-rose-300">
              <div className="flex items-start gap-3">
                <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                <p className="flex-1 leading-snug">{errorMessage}</p>
              </div>
              {(errorMessage.toLowerCase().includes('expired') ||
                errorMessage.toLowerCase().includes('invalid') ||
                errorMessage.toLowerCase().includes('restart')) && (
                <div className="pt-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem('pending_otp_transaction');
                      navigate('/admin/login', { replace: true });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-[11px] font-mono transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={12} />
                    <span>Request New Code (Back to Login)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {successNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-start gap-3 text-xs font-mono text-emerald-300">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="flex-1 leading-snug">{successNotice}</p>
            </div>
          )}

          {/* Expiration Timer Indicator */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs font-mono">
            <span className="text-zinc-400">Code Expiration</span>
            <span
              className={`font-bold ${
                expirySeconds < 120 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
              }`}
            >
              {expirySeconds === 0 ? 'EXPIRED' : formatTime(expirySeconds)}
            </span>
          </div>

          {/* 6 Digit Input Boxes */}
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={idx === 0 ? handlePaste : undefined}
                disabled={isLoading || expirySeconds === 0}
                className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-bold font-mono rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-inner"
              />
            ))}
          </div>

          {/* Verify Button */}
          <button
            type="button"
            onClick={() => submitCode(digits.join(''))}
            disabled={isLoading || digits.join('').length !== 6 || expirySeconds === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>VERIFYING CODE...</span>
              </>
            ) : (
              <>
                <span>VERIFY & ACCESS DASHBOARD</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>

          {/* Resend Cooldown Action */}
          <div className="flex items-center justify-between pt-2 border-t border-zinc-850 text-xs font-mono">
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className={`inline-flex items-center gap-1.5 transition-colors ${
                cooldown > 0 || isResending
                  ? 'text-zinc-600 cursor-not-allowed'
                  : 'text-emerald-400 hover:text-emerald-300 cursor-pointer'
              }`}
            >
              <RefreshCw size={13} className={isResending ? 'animate-spin' : ''} />
              <span>
                {cooldown > 0 ? `Resend Code (${cooldown}s)` : 'Resend Code'}
              </span>
            </button>

            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <p className="mt-6 text-center text-[11px] font-mono text-zinc-600">
          Max 5 attempts allowed • Codes are single-use & expire automatically
        </p>
      </div>
    </div>
  );
};

export default AdminVerifyOtpPage;
