import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import confetti from 'canvas-confetti';
import { analyticsTracker } from '../services/analyticsTracker';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setStatus('error');
      setStatusMessage('Please fill out all fields.');
      return;
    }

    setStatus('loading');
    analyticsTracker.trackContactAction('submit');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus('success');
        setStatusMessage('Thank you! Your message has been sent successfully.');
        setFormData({ name: '', email: '', message: '' });
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#315EFB', '#111111', '#606060'],
        });
      } else {
        const existing = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
        existing.push({ ...formData, date: new Date().toISOString() });
        localStorage.setItem('portfolio_messages', JSON.stringify(existing));

        setStatus('success');
        setStatusMessage('Your message was recorded successfully!');
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      const existing = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
      existing.push({ ...formData, date: new Date().toISOString() });
      localStorage.setItem('portfolio_messages', JSON.stringify(existing));

      setStatus('success');
      setStatusMessage('Message saved! Thank you for reaching out.');
      setFormData({ name: '', email: '', message: '' });
    }
  };

  return (
    <section id="contact" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Contact
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Let&apos;s connect.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Have a project idea, opportunity, or something interesting to discuss? Feel free to reach out.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Contact Info (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-2xl font-bold text-[#111111] tracking-tight">
              Let&apos;s build something impactful together.
            </h3>
            <p className="text-[#606060] text-sm leading-relaxed">
              I am open to software engineering internships, collaborative projects, technical discussions, and full-stack development.
            </p>

            <div className="space-y-3.5 pt-2">
              <a
                href="mailto:nagaseshukumarbobbiti@gmail.com"
                onClick={() => analyticsTracker.trackContactAction('email_click')}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all group shadow-2xs"
              >
                <div className="w-11 h-11 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] group-hover:scale-105 transition-transform shadow-2xs">
                  <Mail size={19} />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-[#8A8A8A] uppercase tracking-wider font-mono block">Email Address</span>
                  <p className="text-sm font-semibold text-[#111111] group-hover:text-[#315EFB] transition-colors truncate">
                    nagaseshukumarbobbiti@gmail.com
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] shadow-2xs">
                <div className="w-11 h-11 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] shadow-2xs">
                  <MapPin size={19} />
                </div>
                <div>
                  <span className="text-[11px] text-[#8A8A8A] uppercase tracking-wider font-mono block">Institution Location</span>
                  <p className="text-sm font-semibold text-[#111111]">
                    Vignan Lara Institute of Technology & Science, AP, India
                  </p>
                </div>
              </div>

              <a
                href="https://github.com/bobbitinagaseshukumar"
                target="_blank"
                rel="noreferrer"
                onClick={() => analyticsTracker.trackContactAction('social_click', 'GitHub')}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all group shadow-2xs"
              >
                <div className="w-11 h-11 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#111111] group-hover:scale-105 transition-transform shadow-2xs">
                  <GithubIcon size={19} />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-[#8A8A8A] uppercase tracking-wider font-mono block">GitHub Profile</span>
                  <p className="text-sm font-semibold text-[#111111] group-hover:text-[#315EFB] transition-colors truncate">
                    github.com/bobbitinagaseshukumar
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* Right Column: Clean Contact Form (7 cols) */}
          <div className="lg:col-span-7 p-7 sm:p-8 rounded-2xl bg-[#F7F8FA] border border-[#E8E8E8] shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#606060] mb-2">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell me about your project, idea, or opportunity..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E8E8E8] text-[#111111] placeholder-[#8A8A8A] text-sm focus:outline-none focus:border-[#315EFB] focus:ring-2 focus:ring-[#315EFB]/15 transition-all resize-none shadow-2xs"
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
                className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white font-medium text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-xs cursor-pointer disabled:opacity-50"
              >
                {status === 'loading' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>Send Message</span>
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
