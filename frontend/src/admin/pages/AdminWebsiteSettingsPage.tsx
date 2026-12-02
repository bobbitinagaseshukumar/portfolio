import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sliders,
  Globe,
  Share2,
  Accessibility,
  Save,
  CheckCircle2,
  AlertCircle,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { websiteSettingsService } from '../../services/websiteSettingsService';
import type { SiteGeneralSettings } from '../../services/websiteSettingsService';

export const AdminWebsiteSettingsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'general' | 'seo' | 'accessibility'>(
    tabParam === 'seo' || tabParam === 'accessibility' ? tabParam : 'general'
  );
  useEffect(() => {
    if (tabParam === 'seo' || tabParam === 'accessibility' || tabParam === 'general') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);
  const [settings, setSettings] = useState<SiteGeneralSettings | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await websiteSettingsService.getSettings();
      setSettings(data);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load website settings.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const updated = await websiteSettingsService.updateSettings(settings);
      setSettings(updated);
      setStatusMessage({ type: 'success', text: 'Global website & SEO configuration saved successfully!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update website settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (field: keyof SiteGeneralSettings, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  const updateAccessibility = (field: string, value: any) => {
    if (!settings) return;
    setSettings({
      ...settings,
      accessibilitySettings: {
        ...settings.accessibilitySettings,
        [field]: value,
      },
    });
  };

  if (isLoading || !settings) {
    return (
      <div className="p-8 text-center text-[#606060]">
        <div className="w-8 h-8 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading website configuration...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
            <Sliders className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Global Website Settings</h1>
            <p className="text-sm text-[#606060] mt-0.5">
              Control website branding, browser titles, SEO metadata, Open Graph sharing, and accessibility.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadSettings()}
            className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reload
          </button>
          <button
            onClick={() => handleSave()}
            disabled={isSaving}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#EBF0FF] text-[#1E40AF] border border-[#BFDBFE]'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-60 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8E8E8] pb-1">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeTab === 'general' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA]'
          }`}
        >
          <Globe className="w-4 h-4" />
          General & Branding
        </button>
        <button
          onClick={() => setActiveTab('seo')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeTab === 'seo' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA]'
          }`}
        >
          <Share2 className="w-4 h-4" />
          SEO & Social Sharing
        </button>
        <button
          onClick={() => setActiveTab('accessibility')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeTab === 'accessibility' ? 'bg-[#111111] text-white shadow-xs' : 'text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA]'
          }`}
        >
          <Accessibility className="w-4 h-4" />
          Accessibility & Responsive
        </button>
      </div>

      {/* TAB 1: GENERAL & BRANDING */}
      {activeTab === 'general' && (
        <div className="bg-white rounded-2xl border border-[#E8E8E8] p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Website Name / Title
              </label>
              <input
                type="text"
                value={settings.siteTitle}
                onChange={(e) => updateField('siteTitle', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Website URL
              </label>
              <input
                type="text"
                value={settings.websiteUrl}
                onChange={(e) => updateField('websiteUrl', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Tagline / Subtitle
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Timezone & Locale
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={settings.timezone}
                  onChange={(e) => updateField('timezone', e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  placeholder="Asia/Kolkata"
                />
                <input
                  type="text"
                  value={settings.defaultLocale}
                  onChange={(e) => updateField('defaultLocale', e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  placeholder="en-US"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Logo Image URL
              </label>
              <input
                type="text"
                value={settings.logoUrl || ''}
                onChange={(e) => updateField('logoUrl', e.target.value)}
                placeholder="https://.../logo.png"
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Favicon URL
              </label>
              <input
                type="text"
                value={settings.faviconUrl || ''}
                onChange={(e) => updateField('faviconUrl', e.target.value)}
                placeholder="https://.../favicon.ico"
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Copyright Notice
              </label>
              <input
                type="text"
                value={settings.copyrightNotice}
                onChange={(e) => updateField('copyrightNotice', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>
          </div>

          {/* Maintenance Mode Section */}
          <div className="pt-6 border-t border-[#E8E8E8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#315EFB]" />
                <h3 className="text-base font-semibold text-[#111111]">Maintenance Mode</h3>
              </div>
              <p className="text-xs text-[#606060] mt-1">
                When enabled, visitors will see a clean branded maintenance banner. Authenticated admins can bypass this screen.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.isMaintenanceMode}
                onChange={(e) => updateField('isMaintenanceMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#315EFB]"></div>
            </label>
          </div>

          {settings.isMaintenanceMode && (
            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Maintenance Notice Message
              </label>
              <textarea
                rows={3}
                value={settings.maintenanceMessage}
                onChange={(e) => updateField('maintenanceMessage', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SEO & SOCIAL SHARING */}
      {activeTab === 'seo' && (
        <div className="bg-white rounded-2xl border border-[#E8E8E8] p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Browser Title / Page Title
              </label>
              <input
                type="text"
                value={settings.browserTitle}
                onChange={(e) => updateField('browserTitle', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
              <p className="text-[11px] text-[#8A8A8A] mt-1">Recommended length: 50-60 characters for optimal Google search rendering.</p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={settings.defaultSeoDescription}
                onChange={(e) => updateField('defaultSeoDescription', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
              <p className="text-[11px] text-[#8A8A8A] mt-1">Recommended length: 150-160 characters for search snippet previews.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Open Graph Title (Social Previews)
              </label>
              <input
                type="text"
                value={settings.ogTitle}
                onChange={(e) => updateField('ogTitle', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Canonical URL
              </label>
              <input
                type="text"
                value={settings.canonicalUrl}
                onChange={(e) => updateField('canonicalUrl', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Open Graph Description
              </label>
              <textarea
                rows={2}
                value={settings.ogDescription}
                onChange={(e) => updateField('ogDescription', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Social Share Image (OG Image URL)
              </label>
              <input
                type="text"
                value={settings.socialShareImageUrl || ''}
                onChange={(e) => updateField('socialShareImageUrl', e.target.value)}
                placeholder="https://.../og-preview.png (1200x630px)"
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Robots Meta Settings
              </label>
              <select
                value={settings.robotsSettings}
                onChange={(e) => updateField('robotsSettings', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              >
                <option value="index, follow">index, follow (Standard Public)</option>
                <option value="noindex, nofollow">noindex, nofollow (Private / Staging)</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, follow">noindex, follow</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Sitemap URL
              </label>
              <input
                type="text"
                value={settings.sitemapUrl}
                onChange={(e) => updateField('sitemapUrl', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-2">
                Robots.txt Content
              </label>
              <textarea
                rows={3}
                value={settings.robotsTxt}
                onChange={(e) => updateField('robotsTxt', e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-xs font-mono outline-none transition"
              />
            </div>
          </div>

          {/* Social Snippet Card Preview */}
          <div className="pt-6 border-t border-[#E8E8E8]">
            <h3 className="text-sm font-semibold text-[#111111] uppercase tracking-wider mb-3">
              Social Card Live Preview
            </h3>
            <div className="max-w-md rounded-2xl border border-[#E8E8E8] overflow-hidden bg-white shadow-xs">
              <div className="h-44 bg-[#F1F3F6] flex items-center justify-center text-[#8A8A8A] text-xs font-mono">
                {settings.socialShareImageUrl ? (
                  <img src={settings.socialShareImageUrl} alt="OG Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-[#315EFB]" />
                    <span>OG Share Image 1200 x 630</span>
                  </div>
                )}
              </div>
              <div className="p-4 space-y-1">
                <span className="text-[10px] uppercase font-mono text-[#8A8A8A] tracking-wider">{settings.websiteUrl}</span>
                <h4 className="text-sm font-bold text-[#111111] truncate">{settings.ogTitle}</h4>
                <p className="text-xs text-[#606060] line-clamp-2">{settings.ogDescription}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ACCESSIBILITY & RESPONSIVENESS */}
      {activeTab === 'accessibility' && (
        <div className="bg-white rounded-2xl border border-[#E8E8E8] p-6 sm:p-8 space-y-6 shadow-2xs">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-[#111111] uppercase tracking-wider">
                  Base Font-Size Scale: {settings.accessibilitySettings?.fontSizeScale || 100}%
                </label>
              </div>
              <input
                type="range"
                min="90"
                max="125"
                step="5"
                value={settings.accessibilitySettings?.fontSizeScale || 100}
                onChange={(e) => updateAccessibility('fontSizeScale', parseInt(e.target.value, 10))}
                className="w-full h-2 bg-[#F1F3F6] rounded-lg appearance-none cursor-pointer accent-[#315EFB]"
              />
              <div className="flex justify-between text-[11px] text-[#8A8A8A] mt-1 font-mono">
                <span>90% (Compact)</span>
                <span>100% (Standard)</span>
                <span>125% (High Legibility)</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-[#111111]">Support Reduced Motion</h4>
                <p className="text-xs text-[#606060] mt-0.5">
                  Gracefully suppress high-frequency 3D particle animations when visitors have prefers-reduced-motion set.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.accessibilitySettings?.reducedMotion ?? false}
                onChange={(e) => updateAccessibility('reducedMotion', e.target.checked)}
                className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
              />
            </div>

            <div className="pt-4 border-t border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-[#111111]">Visible Focus Indicators</h4>
                <p className="text-xs text-[#606060] mt-0.5">
                  Enforce high-visibility WCAG 2.1 accessible focus rings for keyboard tab navigation.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.accessibilitySettings?.visibleFocusRing ?? true}
                onChange={(e) => updateAccessibility('visibleFocusRing', e.target.checked)}
                className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
              />
            </div>

            <div className="pt-4 border-t border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-[#111111]">High-Contrast Palette Enforcer</h4>
                <p className="text-xs text-[#606060] mt-0.5">
                  Ensure all secondary and muted typography meets 4.5:1 minimum contrast ratio against pure white.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.accessibilitySettings?.highContrast ?? false}
                onChange={(e) => updateAccessibility('highContrast', e.target.checked)}
                className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWebsiteSettingsPage;
