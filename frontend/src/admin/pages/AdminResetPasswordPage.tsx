import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight, Check, X } from 'lucide-react';

export const AdminResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { resetPassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Password rules validation (Minimum 6 characters, uppercase, special character, match)
  const rules = useMemo(() => {
    return {
      length: newPassword.length >= 6,
      uppercase: /[A-Z]/.test(newPassword),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword),
      matches: newPassword.length > 0 && newPassword === confirmPassword,
    };
  }, [newPassword, confirmPassword]);

  const allRulesPassed =
    rules.length &&
    rules.uppercase &&
    rules.special &&
    rules.matches;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage('Missing password reset token. Please request a new recovery link.');
      return;
    }

    if (!rules.length) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    if (!rules.uppercase) {
      setErrorMessage('Password must contain at least one uppercase letter (A-Z).');
      return;
    }

    if (!rules.special) {
      setErrorMessage('Password must contain at least one special character (!@#$%^&*...).');
      return;
    }

    if (!rules.matches) {
      setErrorMessage('Passwords do not match. Please verify and try again.');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(token, newPassword, confirmPassword);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to reset password. The link may have expired or already been used.');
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
          <span>← Back to sign in</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-9 shadow-sm">
          
          {/* Top Visual */}
          <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center text-[#111827] mx-auto mb-4">
            <Lock size={20} className="text-[#111827]" />
          </div>

          {/* Heading & Description */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Create a new password
            </h1>
            <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
              Set a secure new password for your administrator account.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] text-xs text-[#991B1B] flex items-start gap-2.5">
              <AlertCircle size={16} className="text-[#DC2626] shrink-0 mt-0.5" />
              <p className="flex-1 leading-snug">{errorMessage}</p>
            </div>
          )}

          {isSuccess ? (
            <div className="space-y-5 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F0FDF4] border border-[#86EFAC] flex items-center justify-center text-[#16A34A]">
                <CheckCircle2 size={24} />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#111827]">Password updated</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Your password has been updated successfully. You can now sign in with your new credentials.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/admin/login"
                  className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <span>Return to sign in</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* New Password */}
              <div>
                <label htmlFor="new-password" className="block text-xs font-medium text-[#374151] mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#9CA3AF] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirm-password" className="block text-xs font-medium text-[#374151] mb-1.5">
                  Confirm new password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-[#E5E7EB] bg-white text-[#111827] placeholder-[#9CA3AF] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] space-y-1.5">
                <span className="text-[11px] font-semibold text-[#374151] block mb-1">
                  Password requirements:
                </span>
                
                <div className="flex items-center gap-2 text-xs">
                  {rules.length ? (
                    <Check size={13} className="text-[#16A34A] shrink-0" />
                  ) : (
                    <X size={13} className="text-[#9CA3AF] shrink-0" />
                  )}
                  <span className={rules.length ? 'text-[#16A34A] font-medium' : 'text-[#6B7280]'}>
                    At least 6 characters in length
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {rules.uppercase ? (
                    <Check size={13} className="text-[#16A34A] shrink-0" />
                  ) : (
                    <X size={13} className="text-[#9CA3AF] shrink-0" />
                  )}
                  <span className={rules.uppercase ? 'text-[#16A34A] font-medium' : 'text-[#6B7280]'}>
                    Contains an uppercase letter (A-Z)
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {rules.special ? (
                    <Check size={13} className="text-[#16A34A] shrink-0" />
                  ) : (
                    <X size={13} className="text-[#9CA3AF] shrink-0" />
                  )}
                  <span className={rules.special ? 'text-[#16A34A] font-medium' : 'text-[#6B7280]'}>
                    Contains a special character (!@#$%^&*...)
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {rules.matches ? (
                    <Check size={13} className="text-[#16A34A] shrink-0" />
                  ) : (
                    <X size={13} className="text-[#9CA3AF] shrink-0" />
                  )}
                  <span className={rules.matches ? 'text-[#16A34A] font-medium' : 'text-[#6B7280]'}>
                    Passwords match
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !allRulesPassed}
                className="w-full h-11 rounded-xl bg-[#111827] hover:bg-[#252D3A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-xs mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <>
                    <span>Update password</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Bottom Link */}
          {!isSuccess && (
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

export default AdminResetPasswordPage;
