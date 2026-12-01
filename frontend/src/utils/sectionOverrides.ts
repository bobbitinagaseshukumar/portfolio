import type React from 'react';
import { type EditorSectionItem, websiteEditorService } from '../services/websiteEditorService';

export interface ResolvedSectionProps {
  heading?: string;
  subtitle?: string;
  badge?: string;
  mediaUrl?: string;
  alignmentClass: string;
  paddingClass: string;
  sectionStyle: React.CSSProperties;
  accentTone: string;
  columns: number;
  content: Record<string, any>;
  settings: Record<string, any>;
}

const ACCENT_MAP: Record<string, string> = {
  indigo: '#4F46E5',
  blue: '#315EFB',
  violet: '#7C3AED',
  teal: '#0D9488',
  emerald: '#10B981',
  amber: '#F59E0B',
};

const PADDING_CLASS_MAP: Record<string, string> = {
  'py-12': 'py-12',
  'py-16': 'py-16',
  'py-20': 'py-20',
  'py-24': 'py-24',
  'py-28': 'py-28',
  'py-32': 'py-32',
  compact: 'py-16',
  normal: 'py-24',
  spacious: 'py-32',
};

export function resolveSectionConfig(
  sec: EditorSectionItem | undefined,
  defaults: { paddingClass?: string; columns?: number } = {}
): ResolvedSectionProps {
  const content = sec?.content || {};
  const settings = sec?.settings || {};

  const rawPadding = settings.paddingY || sec?.paddingY || defaults.paddingClass || 'py-24';
  const paddingClass = PADDING_CLASS_MAP[rawPadding] || defaults.paddingClass || 'py-24';

  const alignment = sec?.alignment || settings.alignment || 'left';
  const alignmentClass =
    alignment === 'center' ? 'text-center mx-auto' : alignment === 'right' ? 'text-right ml-auto' : 'text-left';

  const accentKey = String(settings.glowAccent || 'indigo').toLowerCase();
  const accentTone = ACCENT_MAP[accentKey] || accentKey || '#4F46E5';

  const fontOverride = settings.fontFamilyOverride && settings.fontFamilyOverride !== 'inherit'
    ? `'${settings.fontFamilyOverride}', system-ui, sans-serif`
    : undefined;

  const sectionStyle: React.CSSProperties = {
    ...(fontOverride ? { fontFamily: fontOverride } : {}),
    ...(settings.backgroundColorOverride ? { backgroundColor: settings.backgroundColorOverride } : {}),
    ...(settings.headingColorOverride ? { ['--section-heading-color' as any]: settings.headingColorOverride } : {}),
  };

  const mediaUrl = content.mediaUrl ? websiteEditorService.resolveMediaUrl(content.mediaUrl) : undefined;

  return {
    heading: content.heading || undefined,
    subtitle: content.subtitle || undefined,
    badge: content.badge || undefined,
    mediaUrl,
    alignmentClass,
    paddingClass,
    sectionStyle,
    accentTone,
    columns: Number(settings.columns) || defaults.columns || 3,
    content,
    settings,
  };
}

export function getVisibilityClasses(sec?: EditorSectionItem): string {
  if (!sec) return '';
  const st = sec.settings || {};
  const parts: string[] = [];
  if (st.visibleMobile === false) parts.push('hidden sm:block');
  else parts.push('block');

  if (st.visibleTablet === false) parts.push('md:hidden lg:block');
  if (st.visibleDesktop === false) parts.push('lg:hidden');

  return parts.join(' ');
}
