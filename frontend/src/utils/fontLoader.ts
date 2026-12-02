import apiClient from '../api/client';

/**
 * Centralized Dynamic Font Loader for Google Fonts & Custom Webfonts
 * Injects preconnect links and Google Fonts stylesheets with font-display: swap.
 * Deduplicates font requests to prevent unnecessary network overhead.
 */

const loadedFamilies = new Set<string>();

const SYSTEM_FONTS = new Set([
  'system-ui',
  '-apple-system',
  'BlinkMacSystemFont',
  'Segoe UI',
  'Roboto',
  'Helvetica Neue',
  'Arial',
  'sans-serif',
  'serif',
  'monospace',
  'Georgia',
  'Times New Roman',
  'Courier New',
]);

/**
 * Ensures Google Fonts preconnect origins exist in document <head>.
 */
function ensurePreconnect() {
  if (typeof document === 'undefined') return;

  if (!document.getElementById('gf-preconnect-1')) {
    const link1 = document.createElement('link');
    link1.id = 'gf-preconnect-1';
    link1.rel = 'preconnect';
    link1.href = 'https://fonts.googleapis.com';
    document.head.appendChild(link1);
  }

  if (!document.getElementById('gf-preconnect-2')) {
    const link2 = document.createElement('link');
    link2.id = 'gf-preconnect-2';
    link2.rel = 'preconnect';
    link2.href = 'https://fonts.gstatic.com';
    link2.crossOrigin = 'anonymous';
    document.head.appendChild(link2);
  }
}

/**
 * Loads a Google Font family with specified weights.
 */
export function loadGoogleFont(family: string, weights: number[] = [400, 500, 600, 700]) {
  if (typeof document === 'undefined' || !family) return;

  const cleanFamily = family.trim().replace(/^['"]+|['"]+$/g, '');
  if (SYSTEM_FONTS.has(cleanFamily)) return;

  const cacheKey = `${cleanFamily}:${weights.sort().join(',')}`;
  if (loadedFamilies.has(cacheKey)) return;
  loadedFamilies.add(cacheKey);

  ensurePreconnect();

  const formattedFamily = cleanFamily.replace(/\s+/g, '+');
  const weightsParam = weights.length > 0 ? `:wght@${weights.join(';')}` : '';
  const url = `https://fonts.googleapis.com/css2?family=${formattedFamily}${weightsParam}&display=swap`;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.dataset.fontFamily = cleanFamily;
  document.head.appendChild(link);
}

/**
 * Batch load multiple fonts at once.
 */
export function loadFontFamilies(families: (string | undefined | null)[]) {
  for (const f of families) {
    if (f) loadGoogleFont(f);
  }
}

/**
 * Registers custom uploaded @font-face font URL (served from /api/v1/media/:id/file) in document head.
 */
export function registerCustomFontFace(family: string, fileUrl?: string | null) {
  if (typeof document === 'undefined' || !family || !fileUrl) return;
  const resolvedUrl = fileUrl.startsWith('/api/')
    ? `${apiClient.getBaseURL().replace(/\/api\/?$/, '')}${fileUrl}`
    : fileUrl;
  const styleId = `cf-${family.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  if (document.getElementById(styleId)) return;
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `@font-face { font-family: '${family.replace(/'/g, '')}'; src: url('${resolvedUrl}'); font-display: swap; }`;
  document.head.appendChild(style);
}
