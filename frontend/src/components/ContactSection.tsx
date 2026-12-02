import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Clock, MessageSquare, Copy, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { analyticsTracker } from '../services/analyticsTracker';
import { apiClient } from '../api/client';
import { useCustomLinks } from '../context/CustomLinksContext';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { useProfile } from '../hooks/useProfile';

const INQUIRY_CATEGORIES = [
  { id: 'project', label: 'Project Collaboration' },
  { id: 'internship', label: 'Internship & Career' },
  { id: 'freelance', label: 'Freelance Architecture' },
  { id: 'general', label: 'General Inquiry' },
];

export const ContactSection: React.FC = () => {
  const { links, getLinksForLocation, trackClick } = useCustomLinks();
  const { profile } = useProfile();
  const { getSectionFont } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const contactFont = getSectionFont('contact');
  const cfg = resolveSectionConfig(getSection('contact'), { paddingClass: 'py-28' });
  const contactLinks = getLinksForLocation('contact');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailLink = links.find((l) => l.url.startsWith('mailto:'));
  const displayEmail =
    cfg.content.email ||
    profile.email ||
    (emailLink ? emailLink.url.replace(/^mailto:/i, '') : '') ||
    'nagaseshukumarbobbiti@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(displayEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    inquiryType: 'project',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanSubject = formData.subject.trim();
    const cleanMessage = formData.message.trim();

    if (cleanName.length < 2) {
      setStatus('error');
      setStatusMessage('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus('error');
      setStatusMessage('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 5) {
      setStatusMessage('Please enter a message of at least 5 characters.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setStatusMessage('');
    analyticsTracker.trackContactAction('submit');

    try {
      const response = await apiClient.post<any>('/v1/inquiries', {
        name: cleanName,
        email: cleanEmail,
        inquiryType: formData.inquiryType,
        subject: cleanSubject || `${formData.inquiryType.toUpperCase()} Inquiry from ${cleanName}`,
        message: cleanMessage,
      });

      if (response && response.success) {
        setStatus('success');
        setStatusMessage(
          response.message || 'Thank you! Your message was sent successfully. An automated confirmation has been dispatched to your email.'
        );
        setFormData({ name: '', email: '', inquiryType: 'project', subject: '', message: '' });
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#059669', '#315EFB', '#7C3AED'],
        });
      } else {
        throw new Error(response?.error || response?.message || 'Unable to submit inquiry right now.');
      }
    } catch (err: any) {
      setStatus('error');
      setStatusMessage(
        err?.message || `Could not reach the messaging service right now. Please email ${displayEmail} directly or try again shortly.`
      );
    }
  };

  return (
    <section
      id="contact"
      style={{
        fontFamily: contactFont.fontFamily ? `'${contactFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Radiant Emerald & Cyan Ambient Glow */}
      <div className="absolute top-1/3 left-10 w-96 h-96 rounded-full bg-gradient-to-tr from-emerald-500/6 via-teal-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-gradient-to-bl from-cyan-500/6 via-blue-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-16 ${cfg.alignmentClass}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <MessageSquare size={12} className="text-emerald-600" />
            <span>{cfg.badge || '10 / Direct Communication'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Let&apos;s build something{' '}
                <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  remarkable together.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Have an engineering role, project collaboration, or architectural problem in mind? Reach out and I will respond promptly.'}
          </p>
        </div>

        {/* 2-Column Asymmetric Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Left Column: Contact Cards & Direct Reassurance (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Live Availability Pill */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50/70 to-teal-50/40 border border-emerald-200 shadow-xs">
              <div className="flex items-center gap-3 mb-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-800">
                  Open for Engagement
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A] mb-1">
                Currently Available for Summer 2026 Internships &amp; Select Projects
              </h3>
              <p className="text-xs text-[#475569] leading-relaxed mt-2">
                Undergraduate in B.Tech CSM at Vignan Lara Institute. Ready to contribute to high-impact production systems.
              </p>
            </div>

            {/* Direct Information Pills */}
            <div className="space-y-3.5">
              {isElementVisible('contact', 'directEmail') && (
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4 hover:border-emerald-300 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Mail size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] font-bold">
                    Primary Email
                  </span>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <a
                      href={`mailto:${displayEmail}`}
                      className="text-sm sm:text-base font-bold text-[#0F172A] hover:text-emerald-600 transition-colors truncate"
                    >
                      {displayEmail}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-emerald-50 border border-[#E2E8F0] hover:border-emerald-300 text-[11px] font-bold text-[#334155] hover:text-emerald-700 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedEmail ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      <span>{copiedEmail ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
              )}

              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4 hover:border-teal-300 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <Clock size={22} />
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] font-bold">
                    Fast Response Guarantee
                  </span>
                  <span className="text-sm font-bold text-[#0F172A]">
                    Replies within 24 hours
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4 hover:border-cyan-300 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                  <MapPin size={22} />
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] font-bold">
                    Location
                  </span>
                  <span className="text-sm font-bold text-[#0F172A]">
                    Andhra Pradesh, India (IST / UTC +5:30)
                  </span>
                </div>
              </div>
            </div>

            {/* Dynamic Social Links (falls back cleanly to all public profile links) */}
            {(contactLinks.length > 0 ? contactLinks : links).length > 0 && isElementVisible('contact', 'socialLinks') && (
              <div className="pt-2">
                <span className="block text-xs font-mono uppercase tracking-wider text-[#94A3B8] font-bold mb-3">
                  Social &amp; Engineering Profiles:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(contactLinks.length > 0 ? contactLinks : links).map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target={link.openInNewTab ? '_blank' : '_self'}
                      rel="noreferrer"
                      onClick={() => trackClick(link.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-emerald-50 border border-[#E2E8F0] hover:border-emerald-300 text-xs font-semibold text-[#0F172A] hover:text-emerald-700 transition shadow-2xs"
                    >
                      {link.platform}
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Sleek Interactive Form (7 cols) */}
          {isElementVisible('contact', 'contactForm') && (
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#CBD5E1] shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mb-2 tracking-tight">
                Send a Direct Message
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] mb-6">
                Connected directly to the backend notification engine.
              </p>

              {status === 'success' && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm font-medium flex items-start gap-3">
                  <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                
                {/* Inquiry Category Selector */}
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-2">
                    Inquiry Category
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {INQUIRY_CATEGORIES.map((cat) => {
                      const isSel = formData.inquiryType === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, inquiryType: cat.id })}
                          className={`p-2.5 rounded-xl text-[11px] font-bold text-center transition-all cursor-pointer border ${
                            isSel
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maya Lin"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-[#94A3B8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. maya@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-[#94A3B8]"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Summer 2026 Engineering Internship"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-[#94A3B8]"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your project, team opportunity, or inquiry..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-[#94A3B8]"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-2 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {status === 'loading' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Transmitting Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Message</span>
                      <Send size={15} />
                    </>
                  )}
                </button>
              </form>

            </div>
          </div>
          )}

        </div>

      </div>
    </section>
  );
};

export default ContactSection;
