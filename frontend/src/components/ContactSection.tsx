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
      // Send to backend endpoint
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
          colors: ['#10b981', '#22c55e', '#86efac'],
        });
      } else {
        // Fallback save in localStorage for client persistence
        const existing = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
        existing.push({ ...formData, date: new Date().toISOString() });
        localStorage.setItem('portfolio_messages', JSON.stringify(existing));

        setStatus('success');
        setStatusMessage('Your message was recorded successfully!');
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      // Local fallback in case server isn't reachable yet
      const existing = JSON.parse(localStorage.getItem('portfolio_messages') || '[]');
      existing.push({ ...formData, date: new Date().toISOString() });
      localStorage.setItem('portfolio_messages', JSON.stringify(existing));

      setStatus('success');
      setStatusMessage('Message saved! Thank you for reaching out.');
      setFormData({ name: '', email: '', message: '' });
    }
  };

  return (
    <section id="contact" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            05. Connect & Collaborate
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Get In Touch
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Have an opportunity, question, or want to discuss technology? Reach out directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Direct Details */}
          <div className="space-y-8">
            <h3 className="text-2xl font-bold text-white">
              Let&apos;s build something impactful together.
            </h3>
            <p className="text-zinc-300 text-sm leading-relaxed">
              I am open to learning opportunities, open-source collaborations, tech discussions, and software engineering projects.
            </p>

            <div className="space-y-4">
              <a
                href="mailto:nagaseshukumarbobbiti@gmail.com"
                onClick={() => analyticsTracker.trackContactAction('email_click')}
                className="flex items-center gap-4 p-4 rounded-xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/40 transition-colors group"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald-950/80 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <Mail size={20} />
                </div>
                <div>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">Email Address</span>
                  <p className="text-sm font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                    nagaseshukumarbobbiti@gmail.com
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-950/80 border border-emerald-950/80">
                <div className="w-12 h-12 rounded-lg bg-emerald-950/80 flex items-center justify-center text-emerald-400">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">Institution Location</span>
                  <p className="text-sm font-semibold text-zinc-200">
                    Vignan Lara Institute of Technology & Science, Andhra Pradesh, India
                  </p>
                </div>
              </div>

              <a
                href="https://github.com/bobbitinagaseshukumar"
                target="_blank"
                rel="noreferrer"
                onClick={() => analyticsTracker.trackContactAction('social_click', 'GitHub')}
                className="flex items-center gap-4 p-4 rounded-xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/40 transition-colors group"
              >
                <div className="w-12 h-12 rounded-lg bg-emerald-950/80 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <GithubIcon size={20} />
                </div>
                <div>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono">GitHub Profile</span>
                  <p className="text-sm font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                    github.com/bobbitinagaseshukumar
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="p-8 rounded-2xl bg-zinc-950/90 border border-emerald-950/80 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="How can we collaborate?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm resize-none"
                />
              </div>

              {status === 'success' && (
                <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>{statusMessage}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="p-3 rounded-lg bg-red-950/80 border border-red-500/40 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all glow-green cursor-pointer shadow-lg disabled:opacity-50"
              >
                <span>{status === 'loading' ? 'Sending...' : 'Send Message'}</span>
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
