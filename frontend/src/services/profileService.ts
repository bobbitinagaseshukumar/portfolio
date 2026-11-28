import { apiClient, ApiError } from '../api/client';

export interface ProfileRecord {
  id?: string;
  name: string;
  title: string;
  shortIntro?: string;
  tagline: string;
  aboutHeading: string;
  aboutDescription: string;
  bio: string;
  detailedBio?: string;
  location: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  heroImageUrl?: string;
  backgroundImageUrl?: string;
  availabilityStatus: string;
  college: string;
  degree: string;
  cgpa: string;
  graduationYear: string;
  githubUrl: string;
  linkedinUrl?: string;
  resumeUrl?: string;
  interests: string[];
  careerObjectives: string;
  aboutVisible: boolean;
  isPublished: boolean;
  isDraft: boolean;
  version: number;
  publishedAt?: string;
  updatedAt?: string;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  url: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
}

export const profileService = {
  /**
   * Public: Fetches published profile
   */
  async getPublicProfile(): Promise<ProfileRecord> {
    const res = await apiClient.get<any>('/v1/profile');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch public profile');
    }
    return res.data;
  },

  /**
   * Protected: Fetches admin profile with draft data
   */
  async getAdminProfile(): Promise<ProfileRecord> {
    const res = await apiClient.get<any>('/v1/profile/admin');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch admin profile');
    }
    return res.data;
  },

  /**
   * Protected: Updates profile (save draft or save direct)
   */
  async updateProfile(updates: Partial<ProfileRecord>, isDraft: boolean = true): Promise<ProfileRecord> {
    const res = await apiClient.put<any>('/v1/profile', { ...updates, isDraft });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update profile');
    }
    return res.data;
  },

  /**
   * Protected: Publishes profile to live site
   */
  async publishProfile(): Promise<ProfileRecord> {
    const res = await apiClient.post<any>('/v1/profile/publish', {});
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to publish profile');
    }
    return res.data;
  },

  /**
   * Protected: Unpublishes profile from public view
   */
  async unpublishProfile(): Promise<ProfileRecord> {
    const res = await apiClient.post<any>('/v1/profile/unpublish', {});
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to unpublish profile');
    }
    return res.data;
  },

  /**
   * Protected: Uploads an image (Avatar, Hero, Background)
   */
  async uploadImage(
    file: File,
    imageType: 'avatar' | 'hero' | 'background'
  ): Promise<{ url: string; imageType: string }> {
    // Validate format
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      throw new ApiError('Invalid file type. Allowed: JPG, PNG, WebP, SVG.');
    }

    // Validate size (5MB max)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new ApiError('File size exceeds the 5MB maximum limit.');
    }

    // Read to data URL for transport and local preview
    const fileData = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new ApiError('Failed to read file contents'));
      reader.readAsDataURL(file);
    });

    const res = await apiClient.post<any>('/v1/profile/upload', {
      imageType,
      fileName: file.name,
      fileData,
      mimeType: file.type,
      sizeBytes: file.size,
    });

    if (!res?.data?.url) {
      throw new ApiError(res?.message || 'Upload failed');
    }

    return res.data;
  },

  /**
   * Protected: Restores verified student default values
   */
  async restoreDefault(): Promise<ProfileRecord> {
    const res = await apiClient.post<any>('/v1/profile/restore-default', {});
    return res.data;
  },

  /**
   * Public: Fetches published social links
   */
  async getPublicSocialLinks(): Promise<SocialLinkRecord[]> {
    const res = await apiClient.get<any>('/v1/social-links');
    return Array.isArray(res?.data) ? res.data : [];
  },

  /**
   * Protected: Fetches all social links for editing
   */
  async getAdminSocialLinks(): Promise<SocialLinkRecord[]> {
    const res = await apiClient.get<any>('/v1/social-links/admin');
    return Array.isArray(res?.data) ? res.data : [];
  },

  /**
   * Protected: Creates a new social link
   */
  async createSocialLink(link: Omit<SocialLinkRecord, 'id'>): Promise<SocialLinkRecord> {
    const res = await apiClient.post<any>('/v1/social-links', link);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to create social link');
    }
    return res.data;
  },

  /**
   * Protected: Updates an existing social link
   */
  async updateSocialLink(id: string, updates: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    const res = await apiClient.put<any>(`/v1/social-links/${id}`, updates);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update social link');
    }
    return res.data;
  },

  /**
   * Protected: Deletes a social link
   */
  async deleteSocialLink(id: string): Promise<void> {
    await apiClient.delete(`/v1/social-links/${id}`);
  },
};

export default profileService;
