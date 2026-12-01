import React from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import type { EditorSectionItem } from '../services/websiteEditorService';
import { getVisibilityClasses } from '../utils/sectionOverrides';

interface PreviewSectionFrameProps {
  section: EditorSectionItem;
  children: React.ReactNode;
}

/**
 * Wraps each section cleanly:
 * - Zero overhead/chrome on public `/`
 * - In Visual Website Editor iframe preview (`?preview=draft`), enables click-to-select,
 *   responsive visibility classes, and crisp active section indicator.
 */
export const PreviewSectionFrame: React.FC<PreviewSectionFrameProps> = ({ section, children }) => {
  const { isDraftPreview, selectedPreviewSectionKey, selectSectionFromPreview } = useSiteConfig();
  const visibilityClass = getVisibilityClasses(section);

  if (!isDraftPreview) {
    return (
      <div id={`wrap-${section.sectionKey}`} className={visibilityClass}>
        {children}
      </div>
    );
  }

  const isSelected = selectedPreviewSectionKey === section.sectionKey;

  return (
    <div
      data-editor-section={section.sectionKey}
      onClick={(e) => {
        // Select section in parent editor without hijacking text inputs
        const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        selectSectionFromPreview(section.sectionKey);
      }}
      className={`relative group/preview transition-all duration-150 ${visibilityClass} ${
        isSelected
          ? 'ring-2 ring-inset ring-violet-500 shadow-[inset_0_0_0_2px_rgba(124,58,237,0.18)]'
          : 'hover:ring-1 hover:ring-inset hover:ring-indigo-400/70'
      }`}
    >
      {/* Subtle top-left section pill in live editor preview */}
      <div
        className={`pointer-events-none absolute top-2 left-3 z-40 transition-opacity ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/preview:opacity-100'
        }`}
      >
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold shadow-sm ${
            isSelected
              ? 'bg-violet-600 text-white'
              : 'bg-white/95 text-slate-800 border border-indigo-200 backdrop-blur-xs'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-indigo-500'}`}
          />
          <span>{section.name}</span>
        </span>
      </div>

      {children}
    </div>
  );
};

export default PreviewSectionFrame;
