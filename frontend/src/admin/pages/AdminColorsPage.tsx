import React, { useState, useEffect, useCallback } from 'react';
import {
  Palette,
  Save,
  Radio,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { appearanceService } from '../../services/appearanceService';
import { useAppearance } from '../../context/AppearanceContext';
import { useSiteConfig } from '../../context/SiteConfigContext';

interface ColorTokenDef {
  key: string;
  label: string;
  description: string;
  group: 'brand' | 'surfaces' | 'typography' | 'interactive';
}

const COLOR_TOKEN_DEFS: ColorTokenDef[] = [
  { key: 'primary', label: 'Primary Color', description: 'Primary brand & CTA accent', group: 'brand' },
  { key: 'secondary', label: 'Secondary Color', description: 'Supporting highlight & badges', group: 'brand' },
  { key: 'accent', label: 'Accent Color', description: 'Decorative & interactive emphasis', group: 'brand' },
  { key: 'gradient_start', label: 'Gradient Start', description: 'Hero/accent gradient start stop', group: 'brand' },
  { key: 'gradient_end', label: 'Gradient End', description: 'Hero/accent gradient end stop', group: 'brand' },
  { key: 'background', label: 'Page Background', description: 'Main website canvas backdrop', group: 'surfaces' },
  { key: 'section_background', label: 'Section Background', description: 'Alternating band surface fill', group: 'surfaces' },
  { key: 'card_background', label: 'Card Background', description: 'Elevated card surface color', group: 'surfaces' },
  { key: 'border', label: 'Border Color', description: 'Crisp dividers and card outlines', group: 'surfaces' },
  { key: 'heading', label: 'Heading Color', description: 'H1-H6 primary title ink', group: 'typography' },
  { key: 'body', label: 'Body Text Color', description: 'Paragraph & long-form ink', group: 'typography' },
  { key: 'muted', label: 'Muted Text Color', description: 'Metadata, captions, timestamps', group: 'typography' },
  { key: 'button_bg', label: 'Button Background', description: 'Primary CTA button background', group: 'interactive' },
  { key: 'button_text', label: 'Button Text', description: 'Primary CTA button label ink', group: 'interactive' },
  { key: 'link', label: 'Link Color', description: 'Hyperlinks and inline text links', group: 'interactive' },
  { key: 'hover', label: 'Hover Color', description: 'Active hover state accent', group: 'interactive' },
  { key: 'selection', label: 'Selection Color', description: 'Selected pill / text highlight', group: 'interactive' },
];

const FALLBACK_COLORS: Record<string, string> = {
  primary: '#315EFB',
  secondary: '#4F46E5',
  accent: '#06B6D4',
  heading: '#0F172A',
  body: '#334155',
  muted: '#64748B',
  background: '#FFFFFF',
  section_background: '#F8FAFC',
  card_background: '#FFFFFF',
  border: '#E2E8F0',
  button_bg: '#315EFB',
  button_text: '#FFFFFF',
  link: '#315EFB',
  hover: '#2249D4',
  selection: '#EBF0FF',
  gradient_start: '#315EFB',
  gradient_end: '#7C3AED',
};

function contrastWarning(hexBg: string, hexFg: string): string | null {
  try {
    const parse = (h: string) => {
      const c = h.replace('#', '');
      const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.slice(0, 6);
      const r = parseInt(full.slice(0, 2), 16) / 255;
      const g = parseInt(full.slice(2, 4), 16) / 255;
      const b = parseInt(full.slice(4, 6), 16) / 255;
      const lum = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
      return 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
    };
    const l1 = parse(hexBg);
    const l2 = parse(hexFg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratio < 3.5) {
      return `Low readability contrast (${ratio.toFixed(1)}:1). Recommend darker text or lighter background.`;
    }
    return null;
  } catch {
    return null;
  }
}

export const AdminColorsPage: React.FC = () => {
  const { refreshAppearance } = useAppearance();
  const { refreshPublishedSite } = useSiteConfig();

  const [draftColors, setDraftColors] = useState<Record<string, string>>(FALLBACK_COLORS);
  const [publishedColors, setPublishedColors] = useState<Record<string, string>>(FALLBACK_COLORS);
  const [previousColors, setPreviousColors] = useState<Record<string, string>>(FALLBACK_COLORS);
  const [isPublishedState, setIsPublishedState] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadColors = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await appearanceService.getColors();
      const pub = { ...FALLBACK_COLORS, ...(data.published || {}) };
      const drf = { ...FALLBACK_COLORS, ...(data.draft || data.published || {}) };
      setPublishedColors(pub);
      setPreviousColors(drf);
      setDraftColors(drf);
      setIsPublishedState(Boolean(data.isPublished));
    } catch {
      setDraftColors(FALLBACK_COLORS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadColors();
  }, [loadColors]);

  const handleChange = (key: string, value: string) => {
    setDraftColors((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setStatusNotice(null);
    try {
      const res = await appearanceService.updateColors(draftColors, false);
      setPublishedColors({ ...FALLBACK_COLORS, ...res.published });
      setDraftColors({ ...FALLBACK_COLORS, ...res.draft });
      setIsPublishedState(Boolean(res.isPublished));
      setStatusNotice({
        type: 'success',
        text: 'Color tokens saved to Draft in Neon PostgreSQL (public site remains unchanged until Publish).',
      });
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || 'Failed to save color draft.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishLive = async () => {
    setIsSaving(true);
    setStatusNotice(null);
    try {
      const res = await appearanceService.updateColors(draftColors, true);
      setPublishedColors({ ...FALLBACK_COLORS, ...res.published });
      setPreviousColors({ ...FALLBACK_COLORS, ...res.published });
      setDraftColors({ ...FALLBACK_COLORS, ...res.draft });
      setIsPublishedState(true);
      await Promise.all([refreshAppearance(), refreshPublishedSite()]);
      setStatusNotice({
        type: 'success',
        text: 'Website color palette published live and synced with Visual Website Editor.',
      });
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || 'Failed to publish colors live.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setDraftColors({ ...previousColors });
    setStatusNotice({ type: 'success', text: 'Reverted unsaved color edits back to previous loaded values.' });
  };

  const bodyContrastWarn = contrastWarning(draftColors.background, draftColors.heading);
  const btnContrastWarn = contrastWarning(draftColors.button_bg, draftColors.button_text);

  if (isLoading) {
    return (
      <div className="p-10 text-center text-xs font-mono text-[#64748B]">
        Loading website color palette from Neon PostgreSQL...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-600">
              APPEARANCE -&gt; COLORS
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                isPublishedState
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isPublishedState ? 'Published Synced' : 'Unpublished Color Draft'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
            <Palette size={22} className="text-[#315EFB]" />
            <span>Website Colors &amp; Design Tokens Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Control centralized CSS design variables across buttons, surfaces, typography, borders, and gradients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold text-[#334155] hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-indigo-400 text-xs font-bold text-[#0F172A] cursor-pointer disabled:opacity-50"
          >
            <Save size={14} className="text-indigo-600" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={handlePublishLive}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#315EFB] hover:bg-[#2249D4] text-white text-xs font-bold shadow-md shadow-[#315EFB]/25 cursor-pointer disabled:opacity-50"
          >
            <Radio size={14} />
            <span>{isSaving ? 'Publishing...' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center gap-2 text-xs font-semibold ${
            statusNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusNotice.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{statusNotice.text}</span>
        </div>
      )}

      {(bodyContrastWarn || btnContrastWarn) && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          {bodyContrastWarn && <div className="font-semibold">Canvas / Heading Contrast: {bodyContrastWarn}</div>}
          {btnContrastWarn && <div className="font-semibold">Button Contrast: {btnContrastWarn}</div>}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Grouped Color Controls (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          {[
            { id: 'brand', title: 'Brand, Accents & Gradient Stops' },
            { id: 'surfaces', title: 'Backgrounds, Cards & Borders' },
            { id: 'typography', title: 'Typography & Text Ink' },
            { id: 'interactive', title: 'Buttons, Links & Selection States' },
          ].map((group) => (
            <div key={group.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-4 shadow-2xs">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-2">
                <Sparkles size={13} className="text-indigo-600" />
                <span>{group.title}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {COLOR_TOKEN_DEFS.filter((d) => d.group === group.id).map((token) => {
                  const val = draftColors[token.key] || '#FFFFFF';
                  return (
                    <div
                      key={token.key}
                      className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0F172A]">{token.label}</div>
                        <div className="text-[11px] text-[#64748B] truncate">{token.description}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="color"
                          aria-label={`${token.label} color picker`}
                          value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#315EFB'}
                          onChange={(e) => handleChange(token.key, e.target.value.toUpperCase())}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] cursor-pointer p-0.5 bg-white"
                        />
                        <input
                          type="text"
                          aria-label={`${token.label} HEX`}
                          value={val}
                          onChange={(e) => handleChange(token.key, e.target.value)}
                          className="w-22 px-2 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[11px] font-mono font-bold text-[#0F172A]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Live Interactive Palette Preview (5 cols) */}
        <div className="xl:col-span-5 sticky top-6 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                <Eye size={14} className="text-indigo-600" />
                <span>Live Token Preview (Draft vs Live)</span>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-bold text-indigo-600 flex items-center gap-1"
              >
                <span>Open Public Site</span>
                <ExternalLink size={11} />
              </a>
            </div>

            {/* Simulated Mini Website Preview */}
            <div
              style={{
                backgroundColor: draftColors.background,
                color: draftColors.body,
                borderColor: draftColors.border,
              }}
              className="p-6 space-y-5 transition-colors"
            >
              <div
                style={{
                  borderColor: draftColors.border,
                  backgroundColor: draftColors.card_background,
                }}
                className="p-3 rounded-xl border flex items-center justify-between"
              >
                <span style={{ color: draftColors.heading }} className="text-xs font-extrabold">
                  Naga Seshu Kumar
                </span>
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  <span style={{ backgroundColor: draftColors.selection, color: draftColors.primary }} className="px-2 py-0.5 rounded-lg">
                    Home
                  </span>
                  <span style={{ color: draftColors.body }}>About</span>
                  <span style={{ color: draftColors.link }}>Skills</span>
                </div>
              </div>

              <div className="space-y-2">
                <span
                  style={{ backgroundColor: draftColors.selection, color: draftColors.primary, borderColor: draftColors.border }}
                  className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border"
                >
                  Available for Projects
                </span>
                <h3 style={{ color: draftColors.heading }} className="text-xl font-extrabold leading-tight">
                  Building digital experiences that{' '}
                  <span
                    style={{
                      backgroundImage: `linear-gradient(90deg, ${draftColors.gradient_start}, ${draftColors.gradient_end})`,
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                    }}
                  >
                    feel different.
                  </span>
                </h3>
                <p style={{ color: draftColors.body }} className="text-xs leading-relaxed">
                  Full Stack &amp; AI Developer crafting responsive applications backed by Neon PostgreSQL.
                </p>
                <p style={{ color: draftColors.muted }} className="text-[11px]">
                  Muted metadata sample · Updated live via CSS tokens
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  style={{ backgroundColor: draftColors.button_bg, color: draftColors.button_text }}
                  className="px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
                >
                  Explore Projects
                </button>
                <span
                  style={{
                    backgroundColor: draftColors.card_background,
                    borderColor: draftColors.border,
                    color: draftColors.link,
                  }}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  Contact Link
                </span>
              </div>

              <div
                style={{
                  backgroundColor: draftColors.section_background,
                  borderColor: draftColors.border,
                }}
                className="p-4 rounded-2xl border"
              >
                <div
                  style={{
                    backgroundColor: draftColors.card_background,
                    borderColor: draftColors.border,
                  }}
                  className="p-3 rounded-xl border space-y-1"
                >
                  <div style={{ color: draftColors.heading }} className="text-xs font-bold">
                    Alternating Section + Card Surface
                  </div>
                  <div style={{ color: draftColors.muted }} className="text-[11px]">
                    Border &amp; Secondary Accent: <span style={{ color: draftColors.secondary }}>{draftColors.secondary}</span> · Accent: <span style={{ color: draftColors.accent }}>{draftColors.accent}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Published vs Draft Delta Check */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1.5">
            <div className="font-bold text-[#0F172A]">Active Published Values Snapshot</div>
            <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
              <span>Published Primary:</span>
              <span className="w-3 h-3 rounded-full inline-block border" style={{ backgroundColor: publishedColors.primary }} />
              <span className="font-mono font-bold">{publishedColors.primary}</span>
              <span>· Background:</span>
              <span className="w-3 h-3 rounded-full inline-block border" style={{ backgroundColor: publishedColors.background }} />
              <span className="font-mono font-bold">{publishedColors.background}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminColorsPage;
