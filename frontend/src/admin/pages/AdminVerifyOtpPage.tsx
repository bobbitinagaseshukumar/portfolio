import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, ArrowLeft, ArrowRight, AlertCircle, CheckCircle2, RotateCw } from 'lucide-react';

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

  // If already authenticated, redirect to intended target or dashboard
  useEffect(() => {
    if (isAuthenticated) {
      const savedTarget = sessionStorage.getItem('pending_admin_redirect') || '/admin/dashboard';
      sessionStorage.removeItem('pending_admin_redirect');
      navigate(savedTarget, { replace: true });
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

  // Cooldown timer (60s countdown)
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
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, '');
    const char = cleaned.slice(-1);

    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);
    setErrorMessage(null);

    // Auto-advance to next box
    if (char && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit if all 6 digits populated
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
    const pasted = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (pasted.length === 6) {
      const chars = pasted.split('');
      setDigits(chars);
      submitCode(pasted);
    } else if (pasted.length > 0) {
      const newDigits = [...digits];
      for (let i = 0; i < Math.min(6, pasted.length); i++) {
        newDigits[i] = pasted[i];
      }
      setDigits(newDigits);
      const nextFocus = Math.min(5, pasted.length);
      inputRefs.current[nextFocus]?.focus();
    }
  };

  const submitCode = async (otpCode: string) => {
    if (!transactionData?.transactionId) return;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      await verifyOtp(transactionData.transactionId, otpCode);
      setSuccessNotice('Email verified successfully. Redirecting you to your dashboard...');
      sessionStorage.removeItem('pending_otp_transaction');
      const savedTarget = sessionStorage.getItem('pending_admin_redirect') || '/admin/dashboard';
      sessionStorage.removeItem('pending_admin_redirect');
      setTimeout(() => {
        navigate(savedTarget, { replace: true });
      }, 500);
    } catch (err: any) {
      const rawMsg = err.message || '';
      if (rawMsg.toLowerCase().includes('expired')) {
        setErrorMessage('This code has expired. Request a new code to continue.');
      } else if (rawMsg.toLowerCase().includes('maximum') || rawMsg.toLowerCase().includes('exceeded')) {
        setErrorMessage('Too many verification attempts. Please wait a few minutes before trying again.');
      } else if (rawMsg.toLowerCase().includes('network') || rawMsg.toLowerCase().includes('fetch')) {
        setErrorMessage("We couldn't verify your code because of a connection problem. Please try again.");
      } else {
        setErrorMessage('The code you entered is incorrect. Please check it and try again.');
      }
      // Clear inputs for retry
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = digits.join('');
    if (fullCode.length !== 6 || digits.includes('')) {
      setErrorMessage('Please enter all 6 digits of your verification code.');
      return;
    }
    submitCode(fullCode);
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending || !transactionData?.transactionId) return;

    setIsResending(true);
    setErrorMessage(null);
    try {
      const res = await resendOtp(transactionData.transactionId);
      setCooldown(res.resendAvailableInSeconds || 60);
      setExpirySeconds(600);
      setSuccessNotice('A new verification code has been sent.');
      setTimeout(() => setSuccessNotice(null), 5000);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to resend verification code. Please return to sign in.');
    } finally {
      setIsResending(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] flex flex-col justify-center py-12 px-4 sm:px-6 selection:bg-[#315EFB] selection:text-white">
      {/* Top Return Link */}
      <div className="absolute top-6 left-6">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to sign in</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-9 shadow-sm">
          
          {/* Top Visual: Small Email Icon in Subtle Circle */}
          <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#111827] mx-auto mb-4">
            <Mail size={20} className="text-[#111827]" />
          </div>

          {/* Heading & Description */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Verify your email
            </h1>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              We&apos;ve sent a verification code to your email address. Enter the code below to continue.
            </p>
            {transactionData?.maskedEmail && (
              <p className="text-xs font-medium text-[#111827] mt-1 font-mono">
                {transactionData.maskedEmail}
              </p>
            )}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-xs text-[#991B1B] space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
                <p className="flex-1 leading-snug">{errorMessage}</p>
              </div>
              {(errorMessage.toLowerCase().includes('expired') ||
                errorMessage.toLowerCase().includes('restart') ||
                errorMessage.toLowerCase().includes('invalid')) && (
                <div className="pt-1 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem('pending_otp_transaction');
                      navigate('/admin/login', { replace: true });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-[#991B1B] text-[11px] font-medium transition-colors cursor-pointer hover:bg-[#FEE2E2]"
                  >
                    <ArrowLeft size={12} />
                    <span>Request New Code (Back to Sign In)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Success Notice */}
          {successNotice && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] text-xs text-[#166534] flex items-center gap-2.5">
              <CheckCircle2 size={16} className="text-[#16A34A] shrink-0" />
              <p className="flex-1 leading-snug">{successNotice}</p>
            </div>
          )}

          {/* OTP Input Form */}
          <form onSubmit={handleManualSubmit} className="space-y-6">
            
            {/* 6 Digit Input Boxes */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  aria-label={`Digit ${idx + 1}`}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={idx === 0 ? handlePaste : undefined}
                  disabled={isLoading}
                  className="w-[clamp(36px,11vw,52px)] h-[clamp(46px,13.5vw,60px)] text-center text-xl sm:text-2xl font-bold font-mono rounded-xl bg-white border border-[#E5E7EB] text-[#111827] focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                />
              ))}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || digits.join('').length !== 6}
              className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying code...</span>
                </>
              ) : (
                <>
                  <span>Verify & continue</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Resend Experience */}
          <div className="mt-6 pt-5 border-t border-[#F1F5F9] text-center text-xs text-[#6B7280]">
            <p className="mb-2">Didn&apos;t receive the code?</p>
            {cooldown > 0 ? (
              <span className="font-mono text-[#9CA3AF]">
                Resend available in {formatCountdown(cooldown)}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="inline-flex items-center gap-1.5 font-medium text-[#315EFB] hover:text-[#111827] transition-colors cursor-pointer"
              >
                <RotateCw size={12} className={isResending ? 'animate-spin' : ''} />
                <span>{isResending ? 'Resending code...' : 'Resend code'}</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminVerifyOtpPage;
