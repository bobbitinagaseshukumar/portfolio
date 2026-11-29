import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, ArrowLeft, Send, CheckCircle2, AlertCircle, Shield } from 'lucide-react';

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
      setSuccessMessage(res.message);
      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to process password recovery request. Please try again.');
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
            ADMIN PASSWORD RECOVERY
          </h1>
          <p className="mt-2 text-xs font-mono text-zinc-400">
            Enter your registered administrator email to receive password recovery instructions.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3 text-xs font-mono text-rose-300">
              <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
              <p className="flex-1 leading-snug">{errorMessage}</p>
            </div>
          )}

          {isSubmitted ? (
            <div className="space-y-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-950/60 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
                <CheckCircle2 size={30} />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold font-mono text-white">Instructions Dispatched</h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  {successMessage ||
                    'If an account exists for this email address, password recovery instructions have been sent.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-[11px] font-mono text-zinc-400 leading-relaxed text-left">
                • Recovery links are single-use and expire in 15 minutes.<br />
                • Remember to check your spam/junk folder if not received shortly.<br />
                • For security, resetting a password terminates all existing sessions.
              </div>

              <div className="pt-2">
                <Link
                  to="/admin/login"
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-semibold font-mono flex items-center justify-center gap-2 transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Return to Sign In</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium font-mono text-zinc-300">
                  Registered Administrator Email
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
                    autoFocus
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>DISPATCHING RECOVERY LINK...</span>
                  </>
                ) : (
                  <>
                    <span>SEND RECOVERY LINK</span>
                    <Send size={14} />
                  </>
                )}
              </button>

              <div className="pt-4 text-center border-t border-zinc-850">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </form>
          )}
        </div>

        {/* Security Notice */}
        <p className="mt-6 text-center text-[11px] font-mono text-zinc-600">
          Protected by End-to-End Cryptographic Recovery Tokens • Zero Passwords Stored in Plaintext
        </p>
      </div>
    </div>
  );
};

export default AdminForgotPasswordPage;
