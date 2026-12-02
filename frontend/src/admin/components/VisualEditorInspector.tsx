import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Palette,
  Layout,
  Sliders,
  FileText,
  Sparkles,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import {
  websiteEditorService,
  type EditorSectionItem,
  type WebsiteDesignConfig,
} from '../../services/websiteEditorService';
import { UniversalUploadField, type UploadedAssetMetadata } from './UniversalUploadField';
import { appearanceService } from '../../services/appearanceService';
import { useAppearance } from '../../context/AppearanceContext';

interface VisualEditorInspectorProps {
  section: EditorSectionItem;
  design: WebsiteDesignConfig;
  fonts: Array<{ id?: string; family: string; category?: string }>;
  themes: Array<{ id: string; name: string; slug: string; colors?: Record<string, string> }>;
  onUpdateSectionContent: (sectionKey: string, field: string, value: any) => void;
  onUpdateSectionMeta: (sectionKey: string, updates: Partial<EditorSectionItem>) => void;
  onUpdateSectionSetting: (sectionKey: string, field: string, value: any) => void;
  onUpdateDesign: (field: keyof WebsiteDesignConfig, value: any) => void;
  onApplyThemePreset: (themeId: string) => void;
  onToggleVisibility: (sectionKey: string) => void;
  onSaveDraft: () => void;
  isSaving: boolean;
}

const SECTION_ADMIN_ROUTE: Record<string, { label: string; to: string }> = {
  hero: { label: 'Open Profile & Bio Manager', to: '/admin/profile' },
  about: { label: 'Open Profile Bio Editor', to: '/admin/profile' },
  'quick-profile': { label: 'Open Website Links Manager', to: '/admin/links/coding' },
  skills: { label: 'Open Technical Skills Catalog', to: '/admin/skills' },
  projects: { label: 'Manage Projects Catalog', to: '/admin/projects' },
  education: { label: 'Manage Education Timeline', to: '/admin/education' },
  experience: { label: 'Manage Experience Records', to: '/admin/experience' },
  achievements: { label: 'Manage Honors & Achievements', to: '/admin/achievements' },
  certifications: { label: 'Manage Certifications & PDFs', to: '/admin/media/documents' },
  resume: { label: 'Open Resume & PDF Manager', to: '/admin/resumes' },
  contact: { label: 'Open Contact Links & Messages', to: '/admin/links/contact' },
  header: { label: 'Manage Navigation & Brand Font', to: '/admin/appearance/fonts' },
  footer: { label: 'Manage Website Links & Colors', to: '/admin/appearance/colors' },
};

const CURATED_FONTS = [
  'Plus Jakarta Sans',
  'Inter',
  'Outfit',
  'Space Grotesk',
  'DM Sans',
  'JetBrains Mono',
  'Fira Code',
];

export const VisualEditorInspector: React.FC<VisualEditorInspectorProps> = ({
  section,
  design,
  fonts,
  themes,
  onUpdateSectionContent,
  onUpdateSectionMeta,
  onUpdateSectionSetting,
  onUpdateDesign,
  onApplyThemePreset,
  onToggleVisibility,
  onSaveDraft,
  isSaving,
}) => {
  const { refreshAppearance } = useAppearance();
  const [activeTab, setActiveTab] = useState<'content' | 'layout' | 'style' | 'controls'>('content');
  const [showGlobalDesign, setShowGlobalDesign] = useState(false);
  const [mediaUploadingNote, setMediaUploadingNote] = useState<string | null>(null);

  const key = section.sectionKey;
  const content = section.content || {};
  const settings = section.settings || {};
  const linkedAdmin = SECTION_ADMIN_ROUTE[key];

  const availableFonts = Array.from(
    new Set([...CURATED_FONTS, ...fonts.map((f) => f.family).filter(Boolean)])
  );

  const handleHeroOrSectionImageChange = async (fileUrl: string, meta?: UploadedAssetMetadata) => {
    if (!fileUrl) {
      onUpdateSectionContent(key, 'mediaUrl', '');
      return;
    }
    // Persist uploaded/cropped image directly into Neon media_assets for clean non-blob URL
    if (fileUrl.startsWith('data:image/')) {
      try {
        setMediaUploadingNote('Persisting cropped asset to Neon media library...');
        const saved = await websiteEditorService.uploadMediaAsset({
          fileName: meta?.fileName || `${key}-visual.png`,
          fileData: fileUrl,
          mimeType: meta?.mimeType || 'image/png',
          width: meta?.width,
          height: meta?.height,
          altText: `${section.name} visual`,
          category: 'image',
          sectionContext: key,
        });
        onUpdateSectionContent(key, 'mediaUrl', saved.publicUrl);
        setMediaUploadingNote('Saved asset to Neon media_assets.');
        setTimeout(() => setMediaUploadingNote(null), 2500);
        return;
      } catch {
        // Fall back to direct URL if upload call returned error
        setMediaUploadingNote(null);
      }
    }
    onUpdateSectionContent(key, 'mediaUrl', fileUrl);
  };

  return (
    <div className="flex flex-col h-full bg-white text-left">
      {/* Inspector Header */}
      <div className="p-4 border-b border-[#E2E8F0] pb-3 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <span className="font-extrabold text-sm text-[#0F172A] block truncate">
              {section.name}
            </span>
            <span className="text-[10px] font-mono text-[#64748B] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
              <span>key: {key}</span>
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
              section.isVisible
                ? 'bg-teal-50 text-teal-700 border-teal-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {section.isVisible ? 'Visible' : 'Hidden'}
          </span>
        </div>

        {/* 4 Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl text-[11px] font-bold">
          {[
            { id: 'content', label: 'Content', icon: FileText },
            { id: 'layout', label: 'Layout', icon: Layout },
            { id: 'style', label: 'Style', icon: Palette },
            { id: 'controls', label: 'Controls', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-1.5 px-1 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon size={11} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Inspector Fields */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'content' && (
          <div className="space-y-4">
            {/* Common Header / Chrome Fields */}
            {key === 'header' && (
              <>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={content.brandName || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'brandName', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                      Monogram
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={content.brandMonogram || ''}
                      onChange={(e) => onUpdateSectionContent(key, 'brandMonogram', e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                      Navbar Subtitle
                    </label>
                    <input
                      type="text"
                      value={content.brandSubtitle || ''}
                      onChange={(e) => onUpdateSectionContent(key, 'brandSubtitle', e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={content.ctaLabel || ''}
                      onChange={(e) => onUpdateSectionContent(key, 'ctaLabel', e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                      CTA Anchor / URL
                    </label>
                    <input
                      type="text"
                      value={content.ctaHref || '#contact'}
                      onChange={(e) => onUpdateSectionContent(key, 'ctaHref', e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Footer Content Fields */}
            {key === 'footer' && (
              <>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    Newsletter Tag
                  </label>
                  <input
                    type="text"
                    value={content.newsletterTag || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'newsletterTag', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    Newsletter Heading
                  </label>
                  <input
                    type="text"
                    value={content.newsletterHeading || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'newsletterHeading', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    Copyright Notice
                  </label>
                  <textarea
                    rows={2}
                    value={content.copyrightText || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'copyrightText', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>
              </>
            )}

            {/* All Content Sections */}
            {key !== 'header' && key !== 'footer' && (
              <>
                {key !== 'hero' && (
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                      Section Eyebrow / Badge
                    </label>
                    <input
                      type="text"
                      value={content.badge || ''}
                      onChange={(e) => onUpdateSectionContent(key, 'badge', e.target.value)}
                      placeholder="e.g., 01 / Overview"
                      className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    {key === 'hero' ? 'Main Hero Headline' : 'Section Headline'}
                  </label>
                  <textarea
                    rows={3}
                    value={content.heading || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'heading', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    Subtitle / Intro Line
                  </label>
                  <textarea
                    rows={2}
                    value={content.subtitle || ''}
                    onChange={(e) => onUpdateSectionContent(key, 'subtitle', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                  />
                </div>

                {/* Section-Specific Contextual Fields */}
                {key === 'hero' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Highlighted Name Badge
                      </label>
                      <input
                        type="text"
                        value={content.nameBadge || ''}
                        onChange={(e) => onUpdateSectionContent(key, 'nameBadge', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Availability Pill
                      </label>
                      <input
                        type="text"
                        value={content.availability || ''}
                        onChange={(e) => onUpdateSectionContent(key, 'availability', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Primary CTA Text
                        </label>
                        <input
                          type="text"
                          value={content.primaryBtnText || ''}
                          onChange={(e) => onUpdateSectionContent(key, 'primaryBtnText', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Secondary CTA Text
                        </label>
                        <input
                          type="text"
                          value={content.secondaryBtnText || ''}
                          onChange={(e) => onUpdateSectionContent(key, 'secondaryBtnText', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div>
                      <UniversalUploadField
                        label="Hero Showcase Artwork (Optional)"
                        helperText="Uploads open mandatory Crop Studio (suggested 16:9) or pick from Image Library."
                        value={websiteEditorService.resolveMediaUrl(content.mediaUrl)}
                        onChange={handleHeroOrSectionImageChange}
                        type="image"
                        aspectRatio="16:9"
                        sectionContext="Hero"
                      />
                      {mediaUploadingNote && (
                        <p className="text-[10px] font-mono text-teal-700 mt-1">{mediaUploadingNote}</p>
                      )}
                    </div>
                  </>
                )}

                {key === 'about' && (
                  <>
                    <div>
                      <UniversalUploadField
                        label="About Section Portrait / Photo"
                        helperText="Choose from Image Library or upload & crop (suggested 4:5 Portrait)"
                        value={websiteEditorService.resolveMediaUrl(content.mediaUrl)}
                        onChange={handleHeroOrSectionImageChange}
                        type="image"
                        aspectRatio="4:5"
                        sectionContext="About"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Institution / University Name
                      </label>
                      <input
                        type="text"
                        value={content.college || ''}
                        onChange={(e) => onUpdateSectionContent(key, 'college', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Editorial Summary Paragraph
                      </label>
                      <textarea
                        rows={3}
                        value={content.summary || ''}
                        onChange={(e) => onUpdateSectionContent(key, 'summary', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                      />
                    </div>
                  </>
                )}

                {key === 'resume' && (
                  <div>
                    <UniversalUploadField
                      label="Resume PDF Document"
                      helperText="Select from PDF & Documents library or upload new PDF"
                      value={websiteEditorService.resolveMediaUrl(content.mediaUrl)}
                      onChange={handleHeroOrSectionImageChange}
                      type="resume"
                      sectionContext="Resume"
                    />
                  </div>
                )}

                {key === 'certifications' && (
                  <div>
                    <UniversalUploadField
                      label="Featured Credential Image / PDF"
                      helperText="Upload certificate image (opens crop editor) or PDF document"
                      value={websiteEditorService.resolveMediaUrl(content.mediaUrl)}
                      onChange={handleHeroOrSectionImageChange}
                      type="certificate"
                      aspectRatio="4:3"
                      sectionContext="Certificate"
                    />
                  </div>
                )}

                {key === 'contact' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Direct Email Address
                      </label>
                      <input
                        type="email"
                        value={content.email || ''}
                        onChange={(e) => onUpdateSectionContent(key, 'email', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Response SLA
                        </label>
                        <input
                          type="text"
                          value={content.responseGuarantee || ''}
                          onChange={(e) => onUpdateSectionContent(key, 'responseGuarantee', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Location Label
                        </label>
                        <input
                          type="text"
                          value={content.location || ''}
                          onChange={(e) => onUpdateSectionContent(key, 'location', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                        />
                      </div>
                    </div>
                  </>
                )}

                {!section.isCore && (
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                      Body Copy / Summary
                    </label>
                    <textarea
                      rows={4}
                      value={content.summary || ''}
                      onChange={(e) => onUpdateSectionContent(key, 'summary', e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                )}
              </>
            )}

            {/* Quick Deep Link to Database CRUD Catalog */}
            {linkedAdmin && (
              <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                <span className="text-[11px] font-bold text-[#0F172A] block">
                  Underlying Database Records
                </span>
                <p className="text-[11px] text-[#64748B] leading-snug">
                  Structured items inside {section.name} sync from your Neon database tables.
                </p>
                <Link
                  to={linkedAdmin.to}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                >
                  <span>{linkedAdmin.label}</span>
                  <ExternalLink size={11} />
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'layout' && (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Layout Variant
              </label>
              <select
                value={section.layoutVariant || 'standard'}
                onChange={(e) => onUpdateSectionMeta(key, { layoutVariant: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white text-[#0F172A]"
              >
                <option value="standard">Standard Editorial (Default)</option>
                <option value="contained">Contained Narrow</option>
                <option value="split_2col">2-Column Asymmetric</option>
                <option value="grid_3col">3-Column Grid</option>
                <option value="timeline">Chronological Timeline</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Heading Alignment
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => onUpdateSectionMeta(key, { alignment: align })}
                    className={`py-2 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                      section.alignment === align
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'bg-white border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Vertical Spacing
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'py-16', label: 'Compact' },
                  { id: 'py-24', label: 'Balanced' },
                  { id: 'py-32', label: 'Spacious' },
                ].map((pad) => (
                  <button
                    key={pad.id}
                    type="button"
                    onClick={() => {
                      onUpdateSectionMeta(key, { paddingY: pad.id });
                      onUpdateSectionSetting(key, 'paddingY', pad.id);
                    }}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                      (settings.paddingY || section.paddingY) === pad.id
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'bg-white border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {pad.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Grid Columns (Desktop)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onUpdateSectionSetting(key, 'columns', col)}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      Number(settings.columns) === col
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'bg-white border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {col} Col
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-4">
            {/* Section Font Override */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Section Font Family
              </label>
              <select
                value={settings.fontFamilyOverride || 'inherit'}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateSectionSetting(key, 'fontFamilyOverride', val);
                  appearanceService
                    .updateTypography({
                      sectionOverrides: {
                        [key]: { fontFamily: val === 'inherit' ? undefined : val, fontWeight: 700 },
                      } as any,
                    })
                    .then(() => refreshAppearance())
                    .catch(() => {});
                }}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white text-[#0F172A]"
              >
                <option value="inherit">Use Global Design Font ({design.fontHeading})</option>
                {availableFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>

            {/* Accent Color Tint */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Section Accent Palette
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { name: 'Indigo', dot: 'bg-indigo-600' },
                  { name: 'Blue', dot: 'bg-blue-600' },
                  { name: 'Violet', dot: 'bg-violet-600' },
                  { name: 'Teal', dot: 'bg-teal-600' },
                ].map((col) => {
                  const active = (settings.glowAccent || 'indigo').toLowerCase() === col.name.toLowerCase();
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => onUpdateSectionSetting(key, 'glowAccent', col.name.toLowerCase())}
                      className={`p-2 rounded-xl text-[10px] font-bold border flex flex-col items-center gap-1 cursor-pointer ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${col.dot}`} />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section Background Override */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                Section Background Surface
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings.backgroundColorOverride || '#FFFFFF'}
                  onChange={(e) => onUpdateSectionSetting(key, 'backgroundColorOverride', e.target.value)}
                  className="w-9 h-9 rounded-xl border border-[#CBD5E1] cursor-pointer p-0.5 bg-white"
                />
                <input
                  type="text"
                  value={settings.backgroundColorOverride || ''}
                  placeholder="Default (#FFFFFF)"
                  onChange={(e) => onUpdateSectionSetting(key, 'backgroundColorOverride', e.target.value)}
                  className="flex-1 p-2 rounded-xl border border-[#CBD5E1] text-xs font-mono text-[#0F172A]"
                />
                {settings.backgroundColorOverride && (
                  <button
                    type="button"
                    onClick={() => onUpdateSectionSetting(key, 'backgroundColorOverride', '')}
                    className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
                    title="Reset section background"
                  >
                    <RotateCcw size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Collapsible Global Design Settings */}
            <div className="pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setShowGlobalDesign((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-xs font-extrabold text-[#0F172A] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles size={13} className="text-violet-600" />
                  <span>Global Site Design Tokens</span>
                </span>
                <span className="text-[10px] font-mono text-indigo-600">
                  {showGlobalDesign ? 'Hide' : 'Edit'}
                </span>
              </button>

              {showGlobalDesign && (
                <div className="space-y-3 pt-2">
                  {themes.length > 0 && (
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                        Theme Preset
                      </label>
                      <select
                        value={design.activeThemeId || ''}
                        onChange={(e) => e.target.value && onApplyThemePreset(e.target.value)}
                        className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs bg-white text-[#0F172A]"
                      >
                        <option value="">Custom Website Palette</option>
                        {themes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                        Canvas BG
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={design.canvasBackground || '#FFFFFF'}
                          onChange={(e) => onUpdateDesign('canvasBackground', e.target.value)}
                          className="w-7 h-7 rounded-lg border border-[#CBD5E1] cursor-pointer"
                        />
                        <span className="text-[11px] font-mono text-[#475569]">
                          {design.canvasBackground}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                        Primary Accent
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={design.primaryColor || '#4F46E5'}
                          onChange={(e) => onUpdateDesign('primaryColor', e.target.value)}
                          className="w-7 h-7 rounded-lg border border-[#CBD5E1] cursor-pointer"
                        />
                        <span className="text-[11px] font-mono text-[#475569]">
                          {design.primaryColor}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                      Global Body Font
                    </label>
                    <select
                      value={design.fontBody || 'Inter'}
                      onChange={(e) => onUpdateDesign('fontBody', e.target.value)}
                      className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs bg-white text-[#0F172A]"
                    >
                      {availableFonts.map((font) => (
                        <option key={font} value={font}>
                          {font}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">Section Visibility</span>
                <span className="text-[10px] text-[#64748B]">
                  Show or hide on website homepage
                </span>
              </div>
              <button
                type="button"
                aria-label="Toggle section visibility"
                onClick={() => onToggleVisibility(key)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  section.isVisible ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                    section.isVisible ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] block">
                Responsive Device Visibility
              </span>
              {[
                { field: 'visibleMobile', label: 'Visible on Mobile (< 768px)' },
                { field: 'visibleTablet', label: 'Visible on Tablet (768px - 1024px)' },
                { field: 'visibleDesktop', label: 'Visible on Desktop (> 1024px)' },
              ].map((bp) => {
                const checked = settings[bp.field] !== false;
                return (
                  <label
                    key={bp.field}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs text-[#0F172A] cursor-pointer"
                  >
                    <span>{bp.label}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => onUpdateSectionSetting(key, bp.field, e.target.checked)}
                      className="rounded text-indigo-600 w-4 h-4 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0]">
              <Link
                to="/admin/website-builder/visibility"
                className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center justify-between transition-colors"
              >
                <span>Granular Homepage Element Visibility</span>
                <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Inspector Footer */}
      <div className="p-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between shrink-0">
        <span className="text-[11px] font-mono text-[#64748B]">
          Order #{section.displayOrder}
        </span>
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={isSaving}
          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Stage Section Draft'}
        </button>
      </div>
    </div>
  );
};

export default VisualEditorInspector;
