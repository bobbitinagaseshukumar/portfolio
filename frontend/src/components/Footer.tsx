import React, { useState } from 'react';
import { ArrowUp, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { apiClient } from '../api/client';
import { useCustomLinks } from '../context/CustomLinksContext';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { useProfile } from '../hooks/useProfile';

export const Footer: React.FC = () => {
  const { getLinksForLocation, trackClick } = useCustomLinks();
  const { getSectionFont, assignments } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const footerFont = getSectionFont('footer');
  const footerAssign = assignments?.footer;
  const brandAssign = assignments?.brand_name;
  const cfg = resolveSectionConfig(getSection('footer'), { paddingClass: 'pt-20 pb-12' });
  const footerLinks = getLinksForLocation('footer');

  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { profile } = useProfile();
  const displayEmail = profile.email || 'nagaseshukumarbobbiti@gmail.com';

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subStatus === 'loading') return;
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
        setSubMsg(res.message || 'Thank you for subscribing to architectural case studies!');
        setEmail('');
      } else {
        throw new Error(res?.error || res?.message || 'Subscription failed.');
      }
    } catch (err: any) {
      setSubStatus('error');
      setSubMsg(err?.message || 'Unable to reach newsletter service right now. Please try again later.');
    }
  };

  return (
    <footer
      id="outro"
      style={{
        fontFamily: footerAssign?.fontFamily
          ? `'${footerAssign.fontFamily}', system-ui, sans-serif`
          : footerFont.fontFamily
          ? `'${footerFont.fontFamily}', system-ui, sans-serif`
          : 'var(--font-footer)',
        backgroundColor: 'var(--color-background, #FFFFFF)',
        color: footerAssign?.textColor || 'var(--color-body, #334155)',
      }}
      className="pt-20 pb-12 border-t border-[#E2E8F0] relative overflow-hidden"
    >
      {/* Radiant Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 bg-gradient-to-t from-indigo-500/5 via-blue-500/3 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8 space-y-14">
        
        {/* Top: Newsletter Double Opt-In Strip */}
        {isElementVisible('footer', 'newsletterBox') && (
        <div id="newsletter" className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF] border border-[#CBD5E1] flex flex-col md:flex-row items-center justify-between gap-8 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />

          <div className="max-w-lg text-left">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 block mb-1.5">
              {cfg.content.newsletterTag || 'Engineering Insights & Case Studies'}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              {cfg.content.newsletterHeading || 'Subscribe to Architectural Case Studies'}
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 leading-relaxed">
              Concise architectural deep-dives into scalable web architectures, distributed systems, and applied AI. No spam, ever.
            </p>
          </div>

          <div className="w-full md:w-auto md:min-w-[340px]">
            {subStatus === 'success' ? (
              <div className="flex items-center gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                <span>{subMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email address..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-xs sm:text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                  />
                  <button
                    type="submit"
                    disabled={subStatus === 'loading'}
                    className="px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-indigo-600 text-white font-bold text-xs transition-colors shrink-0 shadow-sm cursor-pointer"
                  >
                    {subStatus === 'loading' ? 'Joining...' : 'Subscribe'}
                  </button>
                </div>
                {subStatus === 'error' && (
                  <p className="text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle size={12} />
                    <span>{subMsg}</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
        )}

        {/* Main Footer Content Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start pt-6 border-t border-[#F1F5F9]">
          
          {/* Brand & Personal Designation (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#315EFB] via-[#6366F1] to-[#06B6D4] text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-md shadow-[#315EFB]/20">
                NS
              </div>
              <div>
                <span
                  style={{
                    fontFamily: brandAssign?.fontFamily
                      ? `'${brandAssign.fontFamily}', system-ui, sans-serif`
                      : 'var(--font-brand-name)',
                    color: brandAssign?.textColor || 'var(--color-heading, #0F172A)',
                  }}
                  className="font-extrabold text-base sm:text-lg tracking-tight block"
                >
                  Naga Seshu Kumar
                </span>
                <span className="text-xs text-[#64748B] font-medium block">
                  Full Stack Developer · Student Developer
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-sm">
              Undergraduate in Computer Science &amp; Machine Learning (CSM) at Vignan Lara Institute of Technology &amp; Science. Class of 2029 · 9.20 CGPA.
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-emerald-700 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Available for Summer 2026 Opportunities</span>
            </div>
          </div>

          {/* Navigation Links (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#94A3B8] block">
              Navigation
            </span>
            <ul className="space-y-2 text-xs sm:text-sm font-semibold text-[#475569]">
              <li>
                <a href="#hero" className="hover:text-indigo-600 transition-colors">Home &amp; Overview</a>
              </li>
              <li>
                <a href="#about" className="hover:text-indigo-600 transition-colors">About &amp; Journey</a>
              </li>
              <li>
                <a href="#skills" className="hover:text-indigo-600 transition-colors">Technical Skills</a>
              </li>
              <li>
                <a href="#projects" className="hover:text-indigo-600 transition-colors">Selected Projects</a>
              </li>
              <li>
                <a href="#education" className="hover:text-indigo-600 transition-colors">Education &amp; Academics</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-indigo-600 transition-colors">Contact Engagement</a>
              </li>
            </ul>
          </div>

          {/* Social Profiles & Direct Contact (4 cols) */}
          <div className="md:col-span-4 space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#94A3B8] block">
              Connect &amp; Follow
            </span>

            {footerLinks.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {footerLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.openInNewTab ? '_blank' : '_self'}
                    rel="noreferrer"
                    onClick={() => trackClick(link.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] hover:border-indigo-300 text-xs font-semibold text-[#0F172A] hover:text-indigo-600 transition shadow-2xs"
                  >
                    <span>{link.platform}</span>
                    <ExternalLink size={10} className="opacity-50" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:text-indigo-600 transition"
                >
                  GitHub
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:text-indigo-600 transition"
                >
                  LinkedIn
                </a>
                <a
                  href="https://leetcode.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:text-indigo-600 transition"
                >
                  LeetCode
                </a>
              </div>
            )}

            <div className="pt-3">
              <span className="block text-xs text-[#94A3B8] font-mono mb-1">Direct Inquiries:</span>
              <a
                href={`mailto:${displayEmail}`}
                className="text-xs font-mono font-bold text-indigo-600 hover:text-indigo-800 transition-colors break-all"
              >
                {displayEmail}
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back-to-Top */}
        <div className="pt-8 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#94A3B8]">
          <p>
            {cfg.content.copyrightText || `© ${new Date().getFullYear()} Naga Seshu Kumar. All rights reserved. Pure White Canvas with Vibrant Accent Palette.`}
          </p>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#CBD5E1] hover:border-indigo-300 text-[#0F172A] hover:text-indigo-600 transition-all cursor-pointer font-bold shadow-2xs hover:-translate-y-0.5"
          >
            <span>Back to top</span>
            <ArrowUp size={13} />
          </button>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
