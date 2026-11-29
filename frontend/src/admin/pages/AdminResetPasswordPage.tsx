import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Shield, ArrowRight, Check, X } from 'lucide-react';

export const AdminResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Password rules validation
  const rules = useMemo(() => {
    return {
      length: newPassword.length >= 12,
      uppercase: /[A-Z]/.test(newPassword),
      lowercase: /[a-z]/.test(newPassword),
      number: /[0-9]/.test(newPassword),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword),
      matches: newPassword.length > 0 && newPassword === confirmPassword,
    };
  }, [newPassword, confirmPassword]);

  const allRulesPassed =
    rules.length &&
    rules.uppercase &&
    rules.lowercase &&
    rules.number &&
    rules.special &&
    rules.matches;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage('Missing password reset token. Please request a new recovery link.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify and try again.');
      return;
    }

    if (newPassword.length < 12) {
      setErrorMessage('Password must be at least 12 characters in length.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword(token, newPassword, confirmPassword);
      setSuccessMessage(res.message);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to reset password. The link may have expired or already been used.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040706] text-zinc-100 flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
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
            <Shield size={32} />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            CHOOSE NEW PASSWORD
          </h1>
          <p className="mt-2 text-xs font-mono text-zinc-400">
            Secure Administrator Authentication & Access Management
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {!token ? (
            <div className="space-y-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-rose-950/60 border border-rose-500/50 flex items-center justify-center text-rose-400">
                <AlertCircle size={30} />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold font-mono text-white">Invalid or Missing Token</h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  This password reset link is invalid or has expired. Please request a new recovery link.
                </p>
              </div>
              <Link
                to="/admin/forgot-password"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Request New Recovery Link</span>
              </Link>
            </div>
          ) : isSuccess ? (
            <div className="space-y-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-950/60 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle2 size={30} />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold font-mono text-white">Password Updated Successfully</h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  {successMessage || 'Your administrator password has been updated. All prior sessions have been invalidated.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-[11px] font-mono text-zinc-400 leading-relaxed text-left">
                • You can now sign in using your new credentials.<br />
                • Remember that password login will still require 2FA email OTP verification.
              </div>

              <div className="pt-2">
                <button
                  onClick={() => navigate('/admin/login')}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Sign In Now</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3 text-xs font-mono text-rose-300">
                  <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                  <p className="flex-1 leading-snug">{errorMessage}</p>
                </div>
              )}

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium font-mono text-zinc-300">
                  New Administrator Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 12 characters"
                    required
                    autoFocus
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium font-mono text-zinc-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-850 space-y-1.5 text-[11px] font-mono">
                <div className="text-zinc-400 font-semibold mb-1">Security Requirements:</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className={`flex items-center gap-1.5 ${rules.length ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.length ? <Check size={12} /> : <X size={12} />}
                    <span>12+ characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${rules.uppercase ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.uppercase ? <Check size={12} /> : <X size={12} />}
                    <span>Uppercase (A-Z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${rules.lowercase ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.lowercase ? <Check size={12} /> : <X size={12} />}
                    <span>Lowercase (a-z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${rules.number ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.number ? <Check size={12} /> : <X size={12} />}
                    <span>Number (0-9)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${rules.special ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.special ? <Check size={12} /> : <X size={12} />}
                    <span>Symbol (!@#$...)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${rules.matches ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {rules.matches ? <Check size={12} /> : <X size={12} />}
                    <span>Passwords match</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !allRulesPassed}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>UPDATING CREDENTIALS...</span>
                  </>
                ) : (
                  <span>RESET PASSWORD & INVALIDATE SESSIONS</span>
                )}
              </button>

              <div className="pt-4 text-center border-t border-zinc-850">
                <Link
                  to="/admin/login"
                  className="text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors"
                >
                  Cancel and Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>

        {/* Footer info */}
        <p className="mt-8 text-center text-[10px] font-mono text-zinc-600 tracking-wider">
          PROTECTED BY 256-BIT CRYPTOGRAPHIC RESET TOKENS & SINGLE-USE EXPIRY
        </p>
      </div>
    </div>
  );
};
export default AdminResetPasswordPage;
