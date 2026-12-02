import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Mail,
  Send,
  Eye,
  Edit3,
  CheckCircle2,
  Clock,
  Users,
  Inbox,
  Settings as SettingsIcon,
  Search,
  RefreshCw,
  Smartphone,
  Monitor,
  ShieldCheck,
  X,
  Sparkles,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export interface EmailTemplate {
  id: string;
  templateId: string;
  category: string;
  name: string;
  subject: string;
  previewText?: string;
  htmlBody: string;
  plainBody: string;
  variablesSchema: Array<{
    key: string;
    description: string;
    required: boolean;
    sampleValue: string;
  }>;
  triggerEvent: string;
  isEnabled: boolean;
  requiresAdminApproval: boolean;
  totalSent: number;
  lastSentAt?: string | null;
}

export interface EmailLog {
  id: string;
  templateId?: string;
  recipient: string;
  subject: string;
  status: string;
  provider: string;
  messageId?: string;
  errorMessage?: string;
  sentAt?: string | null;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  fullName?: string;
  status: 'pending' | 'confirmed' | 'unsubscribed';
  source: string;
  consentTimestamp: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  inquiryType: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  organization?: string;
  budget?: string;
  timeline?: string;
  rating?: number;
  status: string;
  createdAt: string;
}

export interface EmailSettings {
  senderName: string;
  senderEmail: string;
  replyTo: string;
  adminNotificationEmail: string;
  dailySummaryEnabled: boolean;
  weeklyReportEnabled: boolean;
  notifyOnContact: boolean;
  notifyOnProjectInquiry: boolean;
  notifyOnRecruitment: boolean;
  notifyOnCollaboration: boolean;
  notifyOnFeedback: boolean;
  notifyOnSubscriber: boolean;
  notifyOnResumeDownload: boolean;
  timezone: string;
  rateLimitPerHour: number;
}

const CATEGORIES = [
  { id: 'all', label: 'All Templates' },
  { id: 'visitor_activity', label: 'Visitor Activity (A)' },
  { id: 'contact', label: 'Contact (B)' },
  { id: 'project_inquiry', label: 'Project Inquiries (C)' },
  { id: 'recruitment', label: 'Recruitment (D)' },
  { id: 'collaboration', label: 'Collaboration (E)' },
  { id: 'feedback', label: 'Feedback & Reviews (F)' },
  { id: 'newsletter', label: 'Newsletter & Opt-In (G)' },
  { id: 'project_updates', label: 'Showcase Updates (H)' },
  { id: 'documents', label: 'Resume & Docs (I)' },
  { id: 'security', label: 'Security & System (J)' },
  { id: 'admin_alerts', label: 'Admin Alerts (K)' },
  { id: 'automated', label: 'Automated Follow-ups (L)' },
];

export const AdminEmailsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const resolvedTab =
    tabParam === 'logs' || tabParam === 'subscribers' || tabParam === 'inquiries' || tabParam === 'settings'
      ? tabParam
      : 'templates';
  const [activeTab, setActiveTab] = useState<'templates' | 'subscribers' | 'inquiries' | 'logs' | 'settings'>(resolvedTab);
  useEffect(() => {
    if (tabParam === 'logs' || tabParam === 'subscribers' || tabParam === 'inquiries' || tabParam === 'settings' || tabParam === 'templates') {
      setActiveTab(tabParam);
    } else if (tabParam === 'test') {
      setActiveTab('templates');
    }
  }, [tabParam]);
  const [loading, setLoading] = useState(true);

  // KPIs
  const [stats, setStats] = useState({
    totalTemplates: 37,
    activeTemplates: 34,
    totalSent: 0,
    sentToday: 0,
    deliveryRate: 100,
    totalSubscribers: 0,
    confirmedSubscribers: 0,
    totalInquiries: 0,
    newInquiries: 0,
  });

  // Templates Tab
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'gmail' | 'raw'>('desktop');
  const [previewVars, setPreviewVars] = useState<Record<string, string>>({});
  const [testModalTemplate, setTestModalTemplate] = useState<EmailTemplate | null>(null);
  const [testRecipient, setTestRecipient] = useState('nagaseshukumarbobbiti@gmail.com');
  const [testSending, setTestSending] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Other tabs state
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [settings, setSettings] = useState<EmailSettings>({
    senderName: 'Naga Seshu Kumar',
    senderEmail: 'nagaseshukumarbobbiti@gmail.com',
    replyTo: 'nagaseshukumarbobbiti@gmail.com',
    adminNotificationEmail: 'nagaseshukumarbobbiti@gmail.com',
    dailySummaryEnabled: true,
    weeklyReportEnabled: true,
    notifyOnContact: true,
    notifyOnProjectInquiry: true,
    notifyOnRecruitment: true,
    notifyOnCollaboration: true,
    notifyOnFeedback: true,
    notifyOnSubscriber: true,
    notifyOnResumeDownload: true,
    timezone: 'Asia/Kolkata',
    rateLimitPerHour: 60,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [dashRes, tplRes, subsRes, inqRes, logsRes, setsRes] = await Promise.allSettled([
        apiClient.get<any>('/v1/admin/emails/dashboard'),
        apiClient.get<any>('/v1/admin/emails/templates'),
        apiClient.get<any>('/v1/admin/emails/subscribers'),
        apiClient.get<any>('/v1/admin/emails/inquiries'),
        apiClient.get<any>('/v1/admin/emails/logs?limit=50'),
        apiClient.get<any>('/v1/admin/emails/settings'),
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value?.data) {
        setStats(dashRes.value.data);
      }
      if (tplRes.status === 'fulfilled' && tplRes.value?.data) {
        setTemplates(tplRes.value.data);
      }
      if (subsRes.status === 'fulfilled' && subsRes.value?.data) {
        setSubscribers(subsRes.value.data);
      }
      if (inqRes.status === 'fulfilled' && inqRes.value?.data) {
        setInquiries(inqRes.value.data);
      }
      if (logsRes.status === 'fulfilled' && logsRes.value?.data) {
        setLogs(logsRes.value.data);
      }
      if (setsRes.status === 'fulfilled' && setsRes.value?.data) {
        setSettings(setsRes.value.data);
      }
    } catch (err: any) {
      console.warn('Load data notice:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Filter templates
  const filteredTemplates = templates.filter((t) => {
    const matchesCat = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.templateId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleToggleTemplate = async (templateId: string, current: boolean) => {
    try {
      const res = await apiClient.post<any>(`/v1/admin/emails/templates/${templateId}/toggle`, {
        isEnabled: !current,
      });
      if (res?.data) {
        setTemplates((prev) =>
          prev.map((item) => (item.templateId === templateId ? { ...item, isEnabled: !current } : item))
        );
        showToast(`Template ${!current ? 'enabled' : 'disabled'} successfully.`);
      }
    } catch {
      showToast('Failed to update template status.');
    }
  };

  const handleSaveTemplate = async () => {
    if (!editingTemplate) return;
    try {
      await apiClient.put<any>(`/v1/admin/emails/templates/${editingTemplate.templateId}`, {
        name: editingTemplate.name,
        subject: editingTemplate.subject,
        previewText: editingTemplate.previewText,
        htmlBody: editingTemplate.htmlBody,
        plainBody: editingTemplate.plainBody,
        isEnabled: editingTemplate.isEnabled,
        requiresAdminApproval: editingTemplate.requiresAdminApproval,
      });
      setTemplates((prev) =>
        prev.map((item) => (item.templateId === editingTemplate.templateId ? editingTemplate : item))
      );
      setEditingTemplate(null);
      showToast('Template updated and synchronized with database.');
    } catch {
      showToast('Error saving template.');
    }
  };

  const handleSendTest = async () => {
    if (!testModalTemplate || !testRecipient) return;
    setTestSending(true);
    try {
      await apiClient.post<any>(`/v1/admin/emails/templates/${testModalTemplate.templateId}/send-test`, {
        recipient: testRecipient,
        variables: previewVars,
      });
      showToast(`Test email successfully dispatched to ${testRecipient}`);
      setTestModalTemplate(null);
      // Refresh logs
      const logsRes = await apiClient.get<any>('/v1/admin/emails/logs?limit=50');
      if (logsRes?.data) setLogs(logsRes.data);
    } catch {
      showToast('Test email dispatch failed.');
    } finally {
      setTestSending(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await apiClient.put<any>('/v1/admin/emails/settings', settings);
      showToast('Email preferences & notification settings saved.');
    } catch {
      showToast('Failed to save email settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTriggerDigest = async (type: 'daily' | 'weekly') => {
    try {
      await apiClient.post<any>('/v1/admin/emails/trigger-digest', { type });
      showToast(`${type === 'daily' ? 'Daily digest' : 'Weekly report'} dispatched to ${settings.adminNotificationEmail}!`);
    } catch {
      showToast('Failed to trigger digest dispatch.');
    }
  };

  // Helper to render HTML in preview modal replacing variables
  const getRenderedPreviewHtml = () => {
    if (!previewTemplate) return '';
    let html = previewTemplate.htmlBody;
    for (const v of previewTemplate.variablesSchema) {
      const val = previewVars[v.key] !== undefined ? previewVars[v.key] : v.sampleValue;
      html = html.replace(new RegExp(`\\{\\{\\s*${v.key}\\s*\\}\\}`, 'g'), val);
    }
    return html;
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#111827] text-[#0F172A] px-5 py-3 rounded-lg shadow-xl border border-[#CBD5E1] animate-slide-up">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="bg-white border-b border-[#E5E7EB] px-6 lg:px-10 py-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#315EFB] bg-blue-50 border border-blue-100 rounded-full">
                Communications Engine
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> High Deliverability
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
              Portfolio Email Management Center
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              Complete automated email system across all 12 visitor, recruiter, client, and admin interaction categories.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleTriggerDigest('daily')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#111827] bg-white border border-[#E5E7EB] rounded-lg hover:bg-gray-50 transition"
              title="Test dispatch daily summary digest"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#315EFB]" /> Send Daily Digest
            </button>
            <button
              onClick={loadAllData}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#111827] bg-white border border-[#E5E7EB] rounded-lg hover:bg-gray-50 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>

        {/* Top KPI Cards Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E7EB] shadow-xs">
            <span className="text-xs text-[#6B7280] font-medium block">Catalog Templates</span>
            <span className="text-xl font-bold text-[#111827] mt-1 block">
              {stats.activeTemplates} <span className="text-xs text-[#9CA3AF] font-normal">/ {stats.totalTemplates}</span>
            </span>
            <span className="text-[11px] text-emerald-600 font-medium mt-1 block">12 Discrete Categories</span>
          </div>
          <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E7EB] shadow-xs">
            <span className="text-xs text-[#6B7280] font-medium block">Outbound Dispatched</span>
            <span className="text-xl font-bold text-[#111827] mt-1 block">
              {stats.totalSent} <span className="text-xs text-blue-600 font-normal">({stats.sentToday} today)</span>
            </span>
            <span className="text-[11px] text-[#6B7280] mt-1 block">Brevo &amp; Relay</span>
          </div>
          <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E7EB] shadow-xs">
            <span className="text-xs text-[#6B7280] font-medium block">Delivery Success</span>
            <span className="text-xl font-bold text-emerald-600 mt-1 block">
              {stats.deliveryRate}%
            </span>
            <span className="text-[11px] text-[#6B7280] mt-1 block">0 Critical Bounces</span>
          </div>
          <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E7EB] shadow-xs">
            <span className="text-xs text-[#6B7280] font-medium block">Audience Subscribers</span>
            <span className="text-xl font-bold text-[#111827] mt-1 block">
              {stats.totalSubscribers}
            </span>
            <span className="text-[11px] text-[#6B7280] mt-1 block">Double Opt-In</span>
          </div>
          <div className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E5E7EB] shadow-xs col-span-2 md:col-span-1">
            <span className="text-xs text-[#6B7280] font-medium block">Inquiries Received</span>
            <span className="text-xl font-bold text-[#111827] mt-1 block">
              {stats.totalInquiries} <span className="text-xs text-amber-600 font-normal">({stats.newInquiries} new)</span>
            </span>
            <span className="text-[11px] text-[#6B7280] mt-1 block">Contacts, Jobs, Leads</span>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="max-w-7xl mx-auto flex items-center gap-2 border-b border-[#E5E7EB] mt-8 overflow-x-auto pb-px">
          {[
            { id: 'templates', label: 'All 37 Templates', icon: Mail, count: stats.totalTemplates },
            { id: 'inquiries', label: 'Inquiries Inbox', icon: Inbox, count: stats.totalInquiries },
            { id: 'subscribers', label: 'Subscribers & Audience', icon: Users, count: stats.totalSubscribers },
            { id: 'logs', label: 'Delivery Logs & Audit', icon: Clock, count: logs.length },
            { id: 'settings', label: 'Email Settings & Automation', icon: SettingsIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-[#111827] text-[#111827]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111827] hover:border-gray-300'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#315EFB]' : 'text-[#64748B]'}`} />
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={`ml-1 px-2 py-0.5 text-xs rounded-full font-medium ${
                      isActive ? 'bg-[#111827] text-[#0F172A]' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8">
        {/* TAB 1: TEMPLATES CATALOG */}
        {activeTab === 'templates' && (
          <div>
            {/* Search & Category Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              {/* Category selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {CATEGORIES.slice(0, 7).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition whitespace-nowrap border ${
                      selectedCategory === c.id
                        ? 'bg-[#111827] text-[#0F172A] border-[#111827]'
                        : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-gray-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Search box */}
              <div className="relative min-w-[260px]">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search template name, subject, key..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>
            </div>

            {/* Second row of categories */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-none">
              {CATEGORIES.slice(7).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition whitespace-nowrap border ${
                    selectedCategory === c.id
                      ? 'bg-[#111827] text-[#0F172A] border-[#111827]'
                      : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-gray-50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Templates Table Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563] font-semibold">
                      <th className="py-3.5 px-4">Template Name &amp; ID</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Subject Preview</th>
                      <th className="py-3.5 px-4 text-center">Trigger Event</th>
                      <th className="py-3.5 px-4 text-center">Status</th>
                      <th className="py-3.5 px-4 text-center">Sent</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredTemplates.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-[#64748B]">
                          No email templates found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredTemplates.map((t) => (
                        <tr key={t.templateId} className="hover:bg-gray-50/70 transition">
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-[#111827] block text-sm">{t.name}</span>
                            <span className="text-[11px] font-mono text-[#64748B] block">{t.templateId}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-700">
                              {t.category.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <span className="text-[#374151] font-medium block truncate">{t.subject}</span>
                            <span className="text-[11px] text-[#64748B] block truncate">{t.previewText || 'Pure white layout'}</span>
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-[11px] text-[#64748B]">
                            {t.triggerEvent}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => handleToggleTemplate(t.templateId, t.isEnabled)}
                              className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border transition ${
                                t.isEnabled
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-gray-100 text-[#64748B] border-gray-200 hover:bg-gray-200'
                              }`}
                            >
                              {t.isEnabled ? 'Active' : 'Disabled'}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-center text-gray-600 font-medium">
                            {t.totalSent}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setPreviewTemplate(t);
                                  const vars: Record<string, string> = {};
                                  t.variablesSchema.forEach((v) => {
                                    vars[v.key] = v.sampleValue;
                                  });
                                  setPreviewVars(vars);
                                }}
                                className="p-1.5 text-[#64748B] hover:text-[#111827] hover:bg-gray-100 rounded transition"
                                title="Live Preview"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setTestModalTemplate(t);
                                  const vars: Record<string, string> = {};
                                  t.variablesSchema.forEach((v) => {
                                    vars[v.key] = v.sampleValue;
                                  });
                                  setPreviewVars(vars);
                                }}
                                className="p-1.5 text-[#64748B] hover:text-[#315EFB] hover:bg-blue-50 rounded transition"
                                title="Send Test Email"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingTemplate({ ...t })}
                                className="p-1.5 text-[#64748B] hover:text-[#111827] hover:bg-gray-100 rounded transition"
                                title="Edit Template Content"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INQUIRIES INBOX */}
        {activeTab === 'inquiries' && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-xs p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Incoming Inquiries Pipeline</h2>
                <p className="text-xs text-[#64748B]">
                  Client proposals, recruiters, collaborations, and contact messages submitted via public website.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                {inquiries.length} Inquiries Total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563] font-semibold">
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Sender Details</th>
                    <th className="py-3 px-4">Subject / Role</th>
                    <th className="py-3 px-4">Message Snippet</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Received</th>
                    <th className="py-3 px-4 text-right">Direct Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {inquiries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#64748B]">
                        No inquiries received yet. Submit a test through the portfolio contact form.
                      </td>
                    </tr>
                  ) : (
                    inquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-gray-100 text-gray-700">
                            {inq.inquiryType}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#111827] block">{inq.name}</span>
                          <span className="text-[#64748B] block">{inq.email}</span>
                          {inq.organization && <span className="text-[#64748B] block text-[10px]">{inq.organization}</span>}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#111827]">
                          {inq.subject || 'Portfolio Inquiry'}
                        </td>
                        <td className="py-3 px-4 max-w-xs text-gray-600 truncate">
                          {inq.message}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {inq.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-[#64748B] whitespace-nowrap">
                          {new Date(inq.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(inq.subject || 'Portfolio Inquiry')}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] bg-[#111827] rounded hover:bg-[#F1F5F9] transition"
                          >
                            <Mail className="w-3 h-3" /> Reply
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-xs p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Newsletter Audience List</h2>
                <p className="text-xs text-[#64748B]">
                  Strictly double opt-in subscribers receiving technical updates and project announcements.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                {subscribers.filter((s) => s.status === 'confirmed').length} Active Subscribers
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563] font-semibold">
                    <th className="py-3 px-4">Email Address</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Source</th>
                    <th className="py-3 px-4 text-right">Subscribed At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {subscribers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-[#64748B]">
                        No subscribers registered yet.
                      </td>
                    </tr>
                  ) : (
                    subscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 font-semibold text-[#111827]">{sub.email}</td>
                        <td className="py-3 px-4 text-gray-600">{sub.fullName || '—'}</td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              sub.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : sub.status === 'pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-gray-100 text-[#64748B]'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-[10px] text-[#64748B]">{sub.source}</td>
                        <td className="py-3 px-4 text-right text-[#64748B]">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DELIVERY LOGS */}
        {activeTab === 'logs' && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-xs p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-bold text-[#111827]">Outbound Email Audit Trail</h2>
                <p className="text-xs text-[#64748B]">
                  Every outbound email logged with recipient, delivery provider, and timestamp.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full">
                Recent 50 Dispatches
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#4B5563] font-semibold">
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Template ID</th>
                    <th className="py-3 px-4 text-center">Provider</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#64748B]">
                        No email activity logged yet.
                      </td>
                    </tr>
                  ) : (
                    logs.map((l) => (
                      <tr key={l.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 font-semibold text-[#111827]">{l.recipient}</td>
                        <td className="py-3 px-4 text-gray-700 max-w-xs truncate">{l.subject}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-[#64748B]">{l.templateId || 'direct'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gray-100 text-gray-700 uppercase">
                            {l.provider}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              l.status === 'sent' || l.status === 'delivered'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-[#64748B] whitespace-nowrap">
                          {new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS & AUTOMATION */}
        {activeTab === 'settings' && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-8 shadow-xs max-w-4xl">
            <h2 className="text-base font-bold text-[#111827] mb-1">Global Email Configuration</h2>
            <p className="text-xs text-[#64748B] mb-8">
              Configure sender identity, administrative notification destinations, and automated digest schedules.
            </p>

            <div className="space-y-6">
              {/* Sender Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Sender Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.senderName}
                    onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Sender From Email
                  </label>
                  <input
                    type="email"
                    value={settings.senderEmail}
                    onChange={(e) => setSettings({ ...settings, senderEmail: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Reply-To Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.replyTo}
                    onChange={(e) => setSettings({ ...settings, replyTo: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    Admin Notification Destination Email
                  </label>
                  <input
                    type="email"
                    value={settings.adminNotificationEmail}
                    onChange={(e) => setSettings({ ...settings, adminNotificationEmail: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                  />
                </div>
              </div>

              {/* Instant Notification Alerts Switches */}
              <div className="pt-4 border-t border-[#E5E7EB]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
                  Instant Admin Alert Triggers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'notifyOnContact', label: 'Contact Form Submissions' },
                    { key: 'notifyOnProjectInquiry', label: 'New Project Inquiries' },
                    { key: 'notifyOnRecruitment', label: 'Recruiter & Hiring Outreach' },
                    { key: 'notifyOnCollaboration', label: 'Collaboration Proposals' },
                    { key: 'notifyOnFeedback', label: 'Portfolio Reviews & Ratings' },
                    { key: 'notifyOnSubscriber', label: 'New Confirmed Subscribers' },
                    { key: 'notifyOnResumeDownload', label: 'Resume Downloads' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between p-3 border border-[#E5E7EB] rounded-lg cursor-pointer hover:bg-gray-50"
                    >
                      <span className="text-xs font-medium text-[#111827]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean((settings as any)[item.key])}
                        onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                        className="rounded border-gray-300 text-[#315EFB] focus:ring-[#315EFB]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Automated Digests */}
              <div className="pt-4 border-t border-[#E5E7EB]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
                  Automated Digest Schedules
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 border border-[#E5E7EB] rounded-lg">
                    <div>
                      <span className="text-xs font-bold text-[#111827] block">Daily Visitor &amp; Activity Brief</span>
                      <span className="text-[11px] text-[#64748B] block">Dispatched every morning at 08:00 AM IST</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleTriggerDigest('daily')}
                        className="px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
                      >
                        Send Now
                      </button>
                      <input
                        type="checkbox"
                        checked={settings.dailySummaryEnabled}
                        onChange={(e) => setSettings({ ...settings, dailySummaryEnabled: e.target.checked })}
                        className="rounded border-gray-300 text-[#315EFB] focus:ring-[#315EFB]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 border border-[#E5E7EB] rounded-lg">
                    <div>
                      <span className="text-xs font-bold text-[#111827] block">Weekly Performance &amp; Insights Report</span>
                      <span className="text-[11px] text-[#64748B] block">Dispatched every Monday morning</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleTriggerDigest('weekly')}
                        className="px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100"
                      >
                        Send Now
                      </button>
                      <input
                        type="checkbox"
                        checked={settings.weeklyReportEnabled}
                        onChange={(e) => setSettings({ ...settings, weeklyReportEnabled: e.target.checked })}
                        className="rounded border-gray-300 text-[#315EFB] focus:ring-[#315EFB]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Save */}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="px-6 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#111827] rounded-lg hover:bg-[#F1F5F9] transition disabled:opacity-50"
                >
                  {savingSettings ? 'Saving Settings...' : 'Save Email Preferences'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: LIVE PREVIEW MODAL */}
      {/* ========================================================= */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-[#E5E7EB] overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-white">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#315EFB]">
                  Live Responsive Email Preview
                </span>
                <h3 className="text-base font-bold text-[#111827]">{previewTemplate.name}</h3>
              </div>

              <div className="flex items-center gap-2">
                {/* Viewport switchers */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                  <button
                    onClick={() => setPreviewMode('desktop')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                      previewMode === 'desktop' ? 'bg-white shadow-xs text-[#111827]' : 'text-[#64748B]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5 inline mr-1" /> Desktop
                  </button>
                  <button
                    onClick={() => setPreviewMode('mobile')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                      previewMode === 'mobile' ? 'bg-white shadow-xs text-[#111827]' : 'text-[#64748B]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 inline mr-1" /> Mobile (375px)
                  </button>
                </div>

                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1.5 text-[#64748B] hover:text-gray-600 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F9FAFB] flex flex-col md:flex-row gap-6">
              {/* Left Column: Sample Variable Controls */}
              <div className="w-full md:w-72 shrink-0 bg-white p-4 rounded-xl border border-[#E5E7EB] space-y-3">
                <span className="text-xs font-bold text-[#111827] block">Dynamic Variables</span>
                {previewTemplate.variablesSchema.map((v) => (
                  <div key={v.key}>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      {`{{${v.key}}}`}
                    </label>
                    <input
                      type="text"
                      value={previewVars[v.key] ?? v.sampleValue}
                      onChange={(e) => setPreviewVars({ ...previewVars, [v.key]: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs border border-[#E5E7EB] rounded focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                    />
                  </div>
                ))}
              </div>

              {/* Right Column: Email Container Preview */}
              <div className="flex-1 flex justify-center items-start overflow-x-auto py-2">
                <div
                  style={{ width: previewMode === 'mobile' ? '375px' : '100%', maxWidth: '640px' }}
                  className="transition-all bg-white rounded-xl shadow-xs border border-[#E5E7EB] overflow-hidden"
                >
                  <iframe
                    title="Email Preview"
                    srcDoc={getRenderedPreviewHtml()}
                    className="w-full min-h-[580px] border-0"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-[#E5E7EB] bg-white flex justify-between items-center">
              <span className="text-xs text-[#64748B] font-mono">
                Trigger: {previewTemplate.triggerEvent}
              </span>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#111827] rounded-lg hover:bg-[#F1F5F9]"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: SEND TEST EMAIL MODAL */}
      {/* ========================================================= */}
      {testModalTemplate && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#315EFB] flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#111827]">Send Real Test Email</h3>
                  <span className="text-[11px] text-[#64748B]">{testModalTemplate.name}</span>
                </div>
              </div>
              <button onClick={() => setTestModalTemplate(null)} className="text-[#64748B] hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#4B5563] mb-4">
              Dispatches an actual outbound email via Brevo REST API / SMTP to verify inbox rendering and deliverability.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Recipient Email</label>
                <input
                  type="email"
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setTestModalTemplate(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendTest}
                  disabled={testSending || !testRecipient}
                  className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#111827] rounded-lg hover:bg-[#F1F5F9] disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {testSending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {testSending ? 'Dispatching...' : 'Dispatch Test'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: EDIT TEMPLATE MODAL */}
      {/* ========================================================= */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl border border-[#E5E7EB] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#315EFB]">
                  Template Configuration
                </span>
                <h3 className="text-base font-bold text-[#111827]">{editingTemplate.name}</h3>
              </div>
              <button onClick={() => setEditingTemplate(null)} className="text-[#64748B] hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Template Name</label>
                <input
                  type="text"
                  value={editingTemplate.name}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Subject Line</label>
                <input
                  type="text"
                  value={editingTemplate.subject}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Inbox Preview Text (Snippet)</label>
                <input
                  type="text"
                  value={editingTemplate.previewText || ''}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, previewText: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  HTML Body (Table-based pure white layout)
                </label>
                <textarea
                  rows={10}
                  value={editingTemplate.htmlBody}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, htmlBody: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#315EFB]"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E5E7EB] flex justify-end gap-2 bg-gray-50">
              <button
                onClick={() => setEditingTemplate(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-[#E5E7EB] rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTemplate}
                className="px-5 py-2 text-xs font-semibold text-[#0F172A] bg-[#111827] rounded-lg hover:bg-[#F1F5F9]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEmailsPage;
