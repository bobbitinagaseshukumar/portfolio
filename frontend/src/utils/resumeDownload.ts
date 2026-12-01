import { resumeService, type ResumeItem } from '../services/resumeService';
import { apiClient } from '../services/apiClient';

export interface ResumeResolutionResult {
  resume: ResumeItem | null;
  downloadUrl: string | null;
  previewUrl: string | null;
  error?: string;
}

export function resolveAssetUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const apiOrigin = apiClient.getBaseURL().replace(/\/api\/?$/, '');
  if (trimmed.startsWith('/api/') || trimmed.startsWith('/uploads/')) {
    return `${apiOrigin}${trimmed}`;
  }
  return trimmed;
}

export async function resolveActiveResume(passedResume?: ResumeItem | null): Promise<ResumeResolutionResult> {
  let resume = passedResume ?? null;

  if (!resume) {
    try {
      resume = await resumeService.getDefaultResume();
    } catch {
      try {
        const list = await resumeService.getPublicResumes();
        resume = list.find((r) => r.is_default && r.status === 'published')
          || list.find((r) => r.status === 'published')
          || list[0]
          || null;
      } catch {
        resume = null;
      }
    }
  }

  if (!resume) {
    return {
      resume: null,
      downloadUrl: null,
      previewUrl: null,
      error: 'No published resume is currently configured. Please check back soon or send a contact inquiry.',
    };
  }

  const downloadEndpoint = resume.id && !resume.id.startsWith('fallback-')
    ? resumeService.getDownloadUrl(resume.id)
    : resolveAssetUrl(resume.file_url);

  const previewUrl = resolveAssetUrl(resume.file_url) || downloadEndpoint;

  return {
    resume,
    downloadUrl: downloadEndpoint,
    previewUrl,
  };
}

export async function triggerResumeDownload(passedResume?: ResumeItem | null): Promise<{ ok: boolean; message: string; resume?: ResumeItem }> {
  const { resume, downloadUrl, previewUrl, error } = await resolveActiveResume(passedResume);
  if (!resume || !downloadUrl) {
    return { ok: false, message: error || 'Resume file is not available right now.' };
  }

  try {
    const res = await fetch(downloadUrl, { method: 'GET' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || contentType.includes('text/html')) {
      if (previewUrl && previewUrl !== downloadUrl && /^https?:\/\//i.test(previewUrl)) {
        window.open(previewUrl, '_blank', 'noopener,noreferrer');
        return { ok: true, message: `Opened ${resume.title}`, resume };
      }
      return { ok: false, message: 'Resume file could not be downloaded from the server yet.' };
    }

    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = resume.file_name || `${resume.title || 'Resume'}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    return { ok: true, message: `Downloading ${resume.file_name || resume.title}`, resume };
  } catch {
    if (previewUrl && /^https?:\/\//i.test(previewUrl)) {
      window.open(previewUrl, '_blank', 'noopener,noreferrer');
      return { ok: true, message: `Opened ${resume.title}`, resume };
    }
    return { ok: false, message: 'Network error while fetching resume file.' };
  }
}
