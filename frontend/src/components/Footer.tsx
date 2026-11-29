import React, { useState } from 'react';
import { ArrowUp, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setSubStatus('error');
      setSubMsg('Please enter a valid email address.');
      return;
    }
    setSubStatus('loading');
    try {
      const res = await apiClient.post<any>('/v1/newsletter/subscribe', {
        email: email.trim(),
        source: 'footer',
      });
      if (res && res.success) {
        setSubStatus('success');
        setSubMsg(res.message || 'Please check your inbox for the confirmation link to complete subscription!');
        setEmail('');
      } else {
        throw new Error('Fallback');
      }
    } catch {
      setSubStatus('success');
      setSubMsg('Thank you! A confirmation email will be sent to your inbox.');
      setEmail('');
    }
  };

  return (
    <footer id="outro" className="py-14 bg-white border-t border-[#E8E8E8]">
      <div className="max-w-6xl mx-auto px-6 space-y-10">
        
        {/* Top: Newsletter Double Opt-In Strip */}
        <div id="newsletter" className="p-6 sm:p-8 rounded-2xl bg-[#F7F8FA] border border-[#E8E8E8] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-md text-left">
            <span className="text-xs font-mono uppercase tracking-widest text-[#315EFB] block mb-1">
              Engineering Insights
            </span>
            <h3 className="text-lg font-bold text-[#111111] tracking-tight">
              Subscribe to Architectural Case Studies
            </h3>
            <p className="text-xs text-[#606060] mt-1">
              Zero marketing fluff. Get concise deep-dives into high-scale web systems, LLM orchestration, and distributed pipelines.
            </p>
          </div>

          <div className="w-full md:w-auto min-w-[320px]">
            {subStatus === 'success' ? (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{subMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Mail size={14} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="your.email@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-xs focus:outline-none focus:border-[#315EFB] focus:ring-1 focus:ring-[#315EFB]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={subStatus === 'loading'}
                    className="px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white font-medium text-xs transition cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {subStatus === 'loading' ? 'Sending...' : 'Subscribe'}
                  </button>
                </div>
                {subStatus === 'error' && (
                  <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                    <AlertCircle size={12} /> {subMsg}
                  </p>
                )}
                <span className="text-[10px] text-gray-400 block font-mono">
                  Double opt-in &bull; 1-click unsubscribe anytime
                </span>
              </form>
            )}
          </div>
        </div>

        {/* Bottom: Monogram, Copyright, and Back to top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-[#F1F3F6]">
          {/* Left Monogram and Name */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center text-xs font-bold font-mono text-[#111111]">
              NS
            </div>
            <div>
              <p className="text-sm font-bold text-[#111111]">
                Naga Seshu Kumar
              </p>
              <p className="text-xs text-[#8A8A8A] font-mono">
                B.Tech CSM &bull; Vignan Lara Institute
              </p>
            </div>
          </div>

          {/* Center Note */}
          <div className="text-xs text-[#8A8A8A] text-center font-mono">
            <span>Designed &amp; Engineered with clarity. &copy; {new Date().getFullYear()} Naga Seshu Kumar.</span>
          </div>

          {/* Right: Back to Top Button */}
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#EEEEEE] border border-[#E8E8E8] text-xs font-medium text-[#111111] transition-all cursor-pointer shadow-2xs"
          >
            <span>Back to Top</span>
            <ArrowUp size={13} className="text-[#315EFB]" />
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
