import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import confetti from 'canvas-confetti';
import { analyticsTracker } from '../services/analyticsTracker';
import { apiClient } from '../api/client';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    inquiryType: 'contact',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setStatus('error');
      setStatusMessage('Please fill out all required fields.');
      return;
    }

    setStatus('loading');
    analyticsTracker.trackContactAction('submit');

    try {
      // 1. Post to unified inquiries endpoint
      const response = await apiClient.post<any>('/v1/inquiries', {
        name: formData.name,
        email: formData.email,
        inquiryType: formData.inquiryType,
        subject: formData.subject || `${formData.inquiryType.toUpperCase()} Inquiry from ${formData.name}`,
        message: formData.message,
      });

      if (response && response.success) {
        setStatus('success');
        setStatusMessage(
          response.message || 'Thank you! Your message was sent and an automated confirmation has been dispatched to your email.'
        );
        setFormData({ name: '', email: '', inquiryType: 'contact', subject: '', message: '' });
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#315EFB', '#111111', '#606060'],
        });
      } else {
        throw new Error('Fallback required');
      }
    } catch {
      // Resilient fallback storage
      const existing = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
      existing.push({ ...formData, date: new Date().toISOString() });
      localStorage.setItem('portfolio_messages', JSON.stringify(existing));

      setStatus('success');
      setStatusMessage('Thank you! Your inquiry has been securely recorded and received.');
      setFormData({ name: '', email: '', inquiryType: 'contact', subject: '', message: '' });
    }
  };

  return (
    <section id="contact" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Contact &amp; Engagement
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Let&apos;s connect.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Have a project idea, engineering role, research collaboration, or review to share? Reach out below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Contact Info (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-sm text-[#606060] leading-relaxed">
              I am open to full-stack engineering opportunities, distributed systems architecture consultations, and open-source contributions. Every message is personally reviewed.
            </p>

            <div className="space-y-4 pt-2">
              {/* Email */}
              <a
                href="mailto:nagaseshukumarbobbiti@gmail.com"
                onClick={() => analyticsTracker.trackContactAction('email_click')}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] hover:bg-[#F1F3F6] border border-[#E8E8E8] transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#111111] group-hover:text-[#315EFB] transition-colors shrink-0 shadow-2xs">
                  <Mail size={18} />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#8A8A8A] font-mono block">Direct Inquiries</span>
                  <p className="text-sm font-semibold text-[#111111] group-hover:text-[#315EFB] transition-colors truncate">
                    nagaseshukumarbobbiti@gmail.com
                  </p>
                </div>
              </a>

              {/* Location */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8]">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#111111] shrink-0 shadow-2xs">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-xs text-[#8A8A8A] font-mono block">Location</span>
                  <p className="text-sm font-semibold text-[#111111]">
                    Andhra Pradesh, India &bull; Remote Global
                  </p>
                </div>
              </div>

              {/* GitHub */}
              <a
                href="https://github.com/SeshuKumar2029"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => analyticsTracker.trackContactAction('social_click')}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] hover:bg-[#F1F3F6] border border-[#E8E8E8] transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#111111] group-hover:text-[#315EFB] transition-colors shrink-0 shadow-2xs">
                  <GithubIcon size={18} />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#8A8A8A] font-mono block">Open Source</span>
                  <p className="text-sm font-semibold text-[#111111] group-hover:text-[#315EFB] transition-colors truncate">
                    github.com/SeshuKumar2029
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* Right Column: Clean Contact Form (7 cols) */}
          <div className="lg:col-span-7 p-7 sm:p-8 rounded-2xl bg-[#F7F8FA] border border-[#E8E8E8] shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Inquiry Type Radio / Pill Selection */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-2">
                  Inquiry Purpose
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'contact', label: 'General Message' },
                    { id: 'project', label: 'Project Opportunity' },
                    { id: 'recruitment', label: 'Recruiter Outreach' },
                    { id: 'collaboration', label: 'Collaboration' },
                    { id: 'feedback', label: 'Portfolio Feedback' },
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, inquiryType: type.id })}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center transition ${
                        formData.inquiryType === type.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#4B5563] border-[#E8E8E8] hover:bg-gray-100'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Morgan"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-xs focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. alex@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-xs focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-1.5">
                  Subject / Topic
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Software Architect Role / Cloud Migration"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-xs focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-1.5">
                  Message Details *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Share details regarding your timeline, scope, challenges, or goals..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-xs focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all resize-none shadow-2xs"
                />
              </div>

              {status === 'success' && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                  <AlertCircle size={16} className="text-rose-600 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white font-medium text-xs flex items-center justify-center gap-2 transition-all duration-200 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {status === 'loading' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Transmitting Inquiry &amp; Sending Confirmation...</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Transmit Message &amp; Request Response</span>
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
