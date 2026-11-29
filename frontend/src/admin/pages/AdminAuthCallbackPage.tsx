import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Shield, AlertCircle, ArrowLeft } from 'lucide-react';

export const AdminAuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('Verifying Google credentials...');

  useEffect(() => {
    let isMounted = true;

    async function handleAuthCallback() {
      try {
        setStatusText('Exchanging authentication token with Supabase...');
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw new Error(error.message || 'Failed to retrieve Google authentication session.');
        }

        const email = data?.session?.user?.email;
        if (!email) {
          throw new Error('No verified email address received from Google authentication.');
        }

        setStatusText(`Verified identity for ${email}. Initiating secondary security verification...`);

        // Send to backend to verify allowlist and dispatch mandatory email OTP
        const res = await loginWithGoogle(email, true);

        // Store OTP transaction details for verification step
        const transactionPayload = {
          transactionId: res.transactionId,
          maskedEmail: res.maskedEmail,
          resendAvailableInSeconds: res.resendAvailableInSeconds,
          isGoogleAuth: true,
        };

        sessionStorage.setItem('pending_otp_transaction', JSON.stringify(transactionPayload));

        if (isMounted) {
          navigate('/admin/verify-otp', {
            replace: true,
            state: transactionPayload,
          });
        }
      } catch (err: any) {
        if (isMounted) {
          setErrorMessage(
            err.message ||
              'Access denied. Only registered administrator accounts can access this portal.'
          );
        }
      }
    }

    handleAuthCallback();

    return () => {
      isMounted = false;
    };
  }, [navigate, loginWithGoogle]);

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
            ADMINISTRATOR VERIFICATION
          </h1>
          <p className="mt-2 text-xs font-mono text-zinc-400">
            Secure Single Sign-On & Multi-Factor Authentication
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-zinc-950/80 border border-zinc-800/80 p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
          {errorMessage ? (
            <div className="space-y-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-rose-950/60 border border-rose-500/50 flex items-center justify-center text-rose-400">
                <AlertCircle size={30} />
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold font-mono text-rose-400">Authentication Failed</h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                  {errorMessage}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/admin/login"
                  className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-semibold font-mono flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Return to Sign In</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              <div className="w-12 h-12 mx-auto border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-2">
                <h3 className="text-sm font-bold font-mono text-white">Verifying Identity</h3>
                <p className="text-xs text-zinc-400 font-mono leading-relaxed">
                  {statusText}
                </p>
              </div>
              <p className="text-[11px] font-mono text-zinc-500">
                Please wait while we establish your secure session...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAuthCallbackPage;
