import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { KeyRound, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const AdminForgotPasswordPage: React.FC = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMessage('Please enter a valid administrator email address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await forgotPassword(trimmed);
      setSuccessMessage(
        res.message || "If an account exists for that email, you'll receive password reset instructions shortly."
      );
      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to process password recovery request. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-9 shadow-sm">
          
          {/* Top Visual */}
          <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#111827] mx-auto mb-4">
            <KeyRound size={20} className="text-[#111827]" />
          </div>

          {/* Heading & Description */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Reset your password
            </h1>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              Enter your registered email address. We&apos;ll send you instructions to securely reset your password.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-xs text-[#991B1B] flex items-start gap-2.5">
              <AlertCircle size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
              <p className="flex-1 leading-snug">{errorMessage}</p>
            </div>
          )}

          {isSubmitted ? (
            <div className="space-y-5 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F0FDF4] border border-[#86EFAC] flex items-center justify-center text-[#16A34A]">
                <CheckCircle2 size={24} />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#111827]">Instructions sent</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  {successMessage ||
                    "If an account exists for that email, you'll receive password reset instructions shortly."}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-xs text-[#6B7280] leading-relaxed text-left space-y-1">
                <p>• Check your inbox and spam folder for the reset email.</p>
                <p>• Recovery links are single-use and expire in 15 minutes.</p>
                <p>• If you don&apos;t receive it, verify your email address and retry.</p>
              </div>

              <div className="pt-2">
                <Link
                  to="/admin/login"
                  className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <ArrowLeft size={14} />
                  <span>Return to sign in</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="recovery-email" className="block text-xs font-medium text-[#374151] mb-1.5">
                  Email address
                </label>
                <input
                  id="recovery-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#9CA3AF] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending instructions...</span>
                  </>
                ) : (
                  <>
                    <span>Send reset instructions</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Bottom Link */}
          {!isSubmitted && (
            <div className="mt-6 pt-5 border-t border-[#F1F5F9] text-center">
              <Link
                to="/admin/login"
                className="text-xs font-medium text-[#315EFB] hover:text-[#111827] transition-colors"
              >
                Back to sign in
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminForgotPasswordPage;
