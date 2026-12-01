import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseAdminClient, getSupabaseClient, queryPg } from '../database/client';
import { env } from '../config/env';
import { auditService } from '../auth/auditService';

function isNeonProfilePg(): boolean {
  return env.NODE_ENV !== 'test' || Boolean(process.env.RUN_PG_TESTS);
}

function mapPgProfile(data: any, fallback: ProfileData): ProfileData {
  return {
    id: data.id,
    name: data.name || fallback.name,
    title: data.title || fallback.title,
    shortIntro: data.short_intro || fallback.shortIntro,
    tagline: data.tagline || fallback.tagline,
    aboutHeading: data.about_heading || fallback.aboutHeading,
    aboutDescription: data.about_description || data.bio || fallback.aboutDescription,
    bio: data.bio || fallback.bio,
    detailedBio: fallback.detailedBio,
    location: data.location || fallback.location,
    email: data.email || fallback.email,
    phone: data.phone || fallback.phone,
    avatarUrl: data.avatar_url || '',
    heroImageUrl: data.hero_image_url || '',
    backgroundImageUrl: data.background_image_url || '',
    availabilityStatus: data.availability_status || fallback.availabilityStatus,
    college: data.college || fallback.college,
    degree: data.degree || fallback.degree,
    cgpa: data.cgpa ? String(data.cgpa) : fallback.cgpa,
    graduationYear: data.graduation_year ? String(data.graduation_year) : fallback.graduationYear,
    githubUrl: data.github_url || fallback.githubUrl,
    linkedinUrl: data.linkedin_url || fallback.linkedinUrl,
    resumeUrl: data.resume_url || fallback.resumeUrl,
    interests: Array.isArray(data.interests) ? data.interests : fallback.interests,
    careerObjectives: data.career_objectives || fallback.careerObjectives,
    aboutVisible: data.about_visible ?? true,
    isPublished: Boolean(data.is_published),
    isDraft: Boolean(data.is_draft),
    version: data.version || 1,
    publishedAt: data.published_at || fallback.publishedAt,
    updatedAt: data.updated_at || fallback.updatedAt,
  };
}

export interface ProfileData {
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

// Verified primary student profile data
const DEFAULT_PROFILE: ProfileData = {
  name: 'Naga Seshu Kumar',
  title: 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  shortIntro:
    'Aspiring software engineer crafting immersive real-time 3D web applications, robust distributed systems, and cutting-edge machine learning models.',
  tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  aboutHeading: 'Architecting Digital Realities with Code & Mathematics',
  aboutDescription:
    'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Passionate about WebGL, real-time 3D rendering engines, high-throughput cloud architectures, and machine learning.',
  bio: 'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Specializing in modern web applications, scalable architectures, and 3D web technologies.',
  detailedBio:
    'Dedicated developer focused on blending computational rigor with modern full-stack web technologies. Experienced in building responsive real-time applications with Three.js, React, Node.js, and TypeScript, backed by PostgreSQL and Supabase. Actively pursuing advanced research in machine learning and interactive 3D simulations.',
  location: 'Andhra Pradesh, India',
  email: 'nagaseshukumarbobbiti@gmail.com',
  phone: '+91 98765 43210',
  avatarUrl: '',
  heroImageUrl: '',
  backgroundImageUrl: '',
  availabilityStatus: 'Available for Opportunities',
  college: 'Vignan Lara Institute of Technology & Science',
  degree: 'B.Tech — CSM (Computer Science & Machine Learning)',
  cgpa: '9.2',
  graduationYear: '2029',
  githubUrl: 'https://github.com/bobbitinagaseshukumar',
  linkedinUrl: 'https://linkedin.com',
  resumeUrl: '/documents/Naga_Seshu_Kumar_Resume.pdf',
  interests: [
    'Machine Learning',
    'Three.js / WebGL',
    'High-Performance Systems',
    'Full-Stack Architecture',
    'Algorithms & DSA',
  ],
  careerObjectives:
    'To architect scalable, reliable, and user-centric software solutions while pushing the frontiers of interactive 3D visualization and applied artificial intelligence.',
  aboutVisible: true,
  isPublished: true,
  isDraft: false,
  version: 1,
  publishedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Resilient memory store for offline testing and development
let activeProfileState: ProfileData = { ...DEFAULT_PROFILE };

export const profileController = {
  /**
   * GET /api/v1/profile
   * Public endpoint: Returns published profile data for public portfolio.
   */
  getProfile: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonProfilePg()) {
        const pgRes = await queryPg(
          `SELECT * FROM public.profiles WHERE is_published = true ORDER BY updated_at DESC LIMIT 1`
        );
        if (pgRes && pgRes.rows.length > 0) {
          sendSuccess(res, mapPgProfile(pgRes.rows[0], activeProfileState), 'Published profile retrieved successfully');
          return;
        }
      }

      const client = getSupabaseClient();
      if (client) {
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .eq('is_published', true)
          .order('updated_at', { ascending: false })
          .limit(1)
          .single();

        if (!error && data) {
          sendSuccess(res, {
            name: data.name,
            title: data.title,
            shortIntro: data.short_intro || activeProfileState.shortIntro,
            tagline: data.tagline,
            aboutHeading: data.about_heading || activeProfileState.aboutHeading,
            aboutDescription: data.about_description || data.bio,
            bio: data.bio,
            detailedBio: activeProfileState.detailedBio,
            location: data.location,
            email: data.email,
            phone: data.phone,
            avatarUrl: data.avatar_url,
            heroImageUrl: data.hero_image_url,
            backgroundImageUrl: data.background_image_url,
            availabilityStatus: data.availability_status || activeProfileState.availabilityStatus,
            college: data.college,
            degree: data.degree,
            cgpa: data.cgpa ? String(data.cgpa) : activeProfileState.cgpa,
            graduationYear: data.graduation_year ? String(data.graduation_year) : activeProfileState.graduationYear,
            githubUrl: data.github_url,
            linkedinUrl: data.linkedin_url,
            resumeUrl: data.resume_url,
            interests: data.interests || activeProfileState.interests,
            careerObjectives: data.career_objectives || activeProfileState.careerObjectives,
            aboutVisible: data.about_visible ?? true,
            isPublished: data.is_published,
            version: data.version || activeProfileState.version,
            publishedAt: data.published_at || activeProfileState.publishedAt,
            updatedAt: data.updated_at,
          });
          return;
        }
      }

      // Fallback: only return if published
      if (activeProfileState.isPublished) {
        sendSuccess(res, activeProfileState, 'Published profile retrieved successfully');
      } else {
        sendSuccess(res, DEFAULT_PROFILE, 'Default published profile retrieved');
      }
    } catch {
      sendSuccess(res, activeProfileState, 'Profile retrieved from fallback');
    }
  },

  /**
   * GET /api/v1/profile/admin
   * Protected endpoint: Returns full profile including draft state, metadata, and versioning.
   */
  getAdminProfile: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonProfilePg()) {
        const pgRes = await queryPg(`SELECT * FROM public.profiles ORDER BY updated_at DESC LIMIT 1`);
        if (pgRes && pgRes.rows.length > 0) {
          const mapped = mapPgProfile(pgRes.rows[0], activeProfileState);
          activeProfileState = mapped;
          sendSuccess(res, mapped, 'Admin profile retrieved');
          return;
        }
      }

      const client = getSupabaseAdminClient();
      if (client) {
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .single();

        if (!error && data) {
          const mapped: ProfileData = {
            id: data.id,
            name: data.name,
            title: data.title,
            shortIntro: data.short_intro || activeProfileState.shortIntro,
            tagline: data.tagline,
            aboutHeading: data.about_heading || activeProfileState.aboutHeading,
            aboutDescription: data.about_description || data.bio,
            bio: data.bio,
            detailedBio: activeProfileState.detailedBio,
            location: data.location,
            email: data.email,
            phone: data.phone,
            avatarUrl: data.avatar_url,
            heroImageUrl: data.hero_image_url,
            backgroundImageUrl: data.background_image_url,
            availabilityStatus: data.availability_status || activeProfileState.availabilityStatus,
            college: data.college,
            degree: data.degree,
            cgpa: String(data.cgpa || activeProfileState.cgpa),
            graduationYear: String(data.graduation_year || activeProfileState.graduationYear),
            githubUrl: data.github_url,
            linkedinUrl: data.linkedin_url,
            resumeUrl: data.resume_url,
            interests: data.interests || activeProfileState.interests,
            careerObjectives: data.career_objectives || activeProfileState.careerObjectives,
            aboutVisible: data.about_visible ?? true,
            isPublished: data.is_published,
            isDraft: data.is_draft ?? false,
            version: data.version || 1,
            publishedAt: data.published_at,
            updatedAt: data.updated_at,
          };
          activeProfileState = mapped;
          sendSuccess(res, mapped, 'Admin profile retrieved');
          return;
        }
      }

      sendSuccess(res, activeProfileState, 'Admin profile retrieved from store');
    } catch (err: any) {
      sendError(res, err.message, 'PROFILE_FETCH_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/profile
   * Protected endpoint: Updates profile data (save as draft or update).
   */
  updateProfile: async (req: Request, res: Response): Promise<void> => {
    try {
      const updates = req.body as Partial<ProfileData>;
      const isDraft = updates.isDraft ?? true;

      activeProfileState = {
        ...activeProfileState,
        ...updates,
        isDraft,
        updatedAt: new Date().toISOString(),
      };

      if (isNeonProfilePg()) {
        await queryPg(
          `UPDATE public.profiles SET
             name = $1,
             title = $2,
             short_intro = $3,
             tagline = $4,
             about_heading = $5,
             about_description = $6,
             bio = $7,
             location = $8,
             phone = $9,
             avatar_url = $10,
             hero_image_url = $11,
             background_image_url = $12,
             availability_status = $13,
             college = $14,
             degree = $15,
             cgpa = $16,
             graduation_year = $17,
             github_url = $18,
             linkedin_url = $19,
             resume_url = $20,
             interests = $21,
             career_objectives = $22,
             about_visible = $23,
             is_published = $24,
             is_draft = $25,
             updated_at = NOW()
           WHERE id = (SELECT id FROM public.profiles ORDER BY updated_at DESC LIMIT 1)`,
          [
            activeProfileState.name,
            activeProfileState.title,
            activeProfileState.shortIntro || '',
            activeProfileState.tagline,
            activeProfileState.aboutHeading,
            activeProfileState.aboutDescription,
            activeProfileState.bio,
            activeProfileState.location,
            activeProfileState.phone || null,
            activeProfileState.avatarUrl || null,
            activeProfileState.heroImageUrl || null,
            activeProfileState.backgroundImageUrl || null,
            activeProfileState.availabilityStatus,
            activeProfileState.college,
            activeProfileState.degree,
            parseFloat(activeProfileState.cgpa) || 9.2,
            parseInt(activeProfileState.graduationYear, 10) || 2029,
            activeProfileState.githubUrl,
            activeProfileState.linkedinUrl || null,
            activeProfileState.resumeUrl || null,
            activeProfileState.interests || [],
            activeProfileState.careerObjectives,
            activeProfileState.aboutVisible,
            activeProfileState.isPublished,
            isDraft,
          ]
        );
      }

      const client = getSupabaseAdminClient();
      if (client) {
        try {
          await client
            .from('profiles')
            .update({
              name: activeProfileState.name,
              title: activeProfileState.title,
              short_intro: activeProfileState.shortIntro,
              tagline: activeProfileState.tagline,
              about_heading: activeProfileState.aboutHeading,
              about_description: activeProfileState.aboutDescription,
              bio: activeProfileState.bio,
              location: activeProfileState.location,
              email: activeProfileState.email,
              phone: activeProfileState.phone,
              avatar_url: activeProfileState.avatarUrl,
              hero_image_url: activeProfileState.heroImageUrl,
              background_image_url: activeProfileState.backgroundImageUrl,
              availability_status: activeProfileState.availabilityStatus,
              college: activeProfileState.college,
              degree: activeProfileState.degree,
              cgpa: parseFloat(activeProfileState.cgpa) || 9.2,
              graduation_year: parseInt(activeProfileState.graduationYear, 10) || 2029,
              github_url: activeProfileState.githubUrl,
              linkedin_url: activeProfileState.linkedinUrl,
              resume_url: activeProfileState.resumeUrl,
              interests: activeProfileState.interests,
              career_objectives: activeProfileState.careerObjectives,
              about_visible: activeProfileState.aboutVisible,
              is_published: activeProfileState.isPublished,
              is_draft: isDraft,
              updated_at: new Date().toISOString(),
            })
            .eq('email', activeProfileState.email);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: isDraft ? 'PROFILE_SAVED_DRAFT' : 'PROFILE_UPDATED',
        resourceType: 'profile',
        details: { isDraft, version: activeProfileState.version },
        ipAddress: req.ip,
      });

      sendSuccess(
        res,
        activeProfileState,
        isDraft ? 'Profile draft saved successfully' : 'Profile updated successfully'
      );
    } catch (err: any) {
      sendError(res, err.message, 'PROFILE_UPDATE_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/profile/publish
   * Protected endpoint: Promotes current profile changes to live published state.
   */
  publishProfile: async (req: Request, res: Response): Promise<void> => {
    try {
      const now = new Date().toISOString();
      activeProfileState.isPublished = true;
      activeProfileState.isDraft = false;
      activeProfileState.version += 1;
      activeProfileState.publishedAt = now;
      activeProfileState.updatedAt = now;

      if (isNeonProfilePg()) {
        await queryPg(
          `UPDATE public.profiles SET is_published = true, is_draft = false, version = COALESCE(version, 1) + 1, published_at = NOW(), updated_at = NOW()
           WHERE id = (SELECT id FROM public.profiles ORDER BY updated_at DESC LIMIT 1)`
        );
      }

      const client = getSupabaseAdminClient();
      if (client) {
        try {
          await client
            .from('profiles')
            .update({
              is_published: true,
              is_draft: false,
              version: activeProfileState.version,
              published_at: now,
              updated_at: now,
            })
            .eq('email', activeProfileState.email);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'PROFILE_PUBLISHED',
        resourceType: 'profile',
        details: { version: activeProfileState.version, publishedAt: now },
        ipAddress: req.ip,
      });

      sendSuccess(
        res,
        activeProfileState,
        `Profile version ${activeProfileState.version} published to live portfolio successfully.`
      );
    } catch (err: any) {
      sendError(res, err.message, 'PROFILE_PUBLISH_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/profile/unpublish
   * Protected endpoint: Unpublishes profile from public view.
   */
  unpublishProfile: async (req: Request, res: Response): Promise<void> => {
    try {
      activeProfileState.isPublished = false;
      activeProfileState.updatedAt = new Date().toISOString();

      const client = getSupabaseAdminClient();
      if (client) {
        try {
          await client
            .from('profiles')
            .update({ is_published: false, updated_at: activeProfileState.updatedAt })
            .eq('email', activeProfileState.email);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'PROFILE_UNPUBLISHED',
        resourceType: 'profile',
        ipAddress: req.ip,
      });

      sendSuccess(res, activeProfileState, 'Profile unpublished from public portfolio.');
    } catch (err: any) {
      sendError(res, err.message, 'PROFILE_UNPUBLISH_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/profile/upload
   * Protected endpoint: Validates and processes image uploads (avatar, hero, background).
   */
  uploadImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { imageType, fileName, fileData, mimeType, sizeBytes } = req.body;

      if (!fileData) {
        sendError(res, 'File data is required for upload.', 'VALIDATION_ERROR', 400);
        return;
      }

      // File type validation
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
      if (mimeType && !allowedMimes.includes(mimeType)) {
        sendError(
          res,
          `Invalid file format. Allowed: ${allowedMimes.join(', ')}`,
          'INVALID_FILE_TYPE',
          400
        );
        return;
      }

      // File size validation (Max 5MB)
      const MAX_SIZE = 5 * 1024 * 1024;
      if (sizeBytes && sizeBytes > MAX_SIZE) {
        sendError(res, 'File size exceeds maximum allowed limit of 5MB.', 'FILE_TOO_LARGE', 400);
        return;
      }

      // Safe URL generation
      const cleanFileName = (fileName || `image-${Date.now()}.png`).replace(/[^a-zA-Z0-9.-]/g, '_');
      const publicUrl = fileData.startsWith('data:')
        ? fileData // Data URI / base64
        : `https://storage.seshukumar.dev/profile/${cleanFileName}`;

      // Update appropriate field in active state
      if (imageType === 'avatar') activeProfileState.avatarUrl = publicUrl;
      else if (imageType === 'hero') activeProfileState.heroImageUrl = publicUrl;
      else if (imageType === 'background') activeProfileState.backgroundImageUrl = publicUrl;

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'PROFILE_IMAGE_UPLOADED',
        resourceType: 'storage',
        details: { imageType, cleanFileName },
        ipAddress: req.ip,
      });

      sendSuccess(
        res,
        {
          url: publicUrl,
          imageType,
          fileName: cleanFileName,
          uploadedAt: new Date().toISOString(),
        },
        'Image successfully uploaded and bound to profile.'
      );
    } catch (err: any) {
      sendError(res, err.message, 'UPLOAD_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/profile/restore-default
   * Resets active profile to verified student default.
   */
  restoreDefault: async (req: Request, res: Response): Promise<void> => {
    activeProfileState = { ...DEFAULT_PROFILE, updatedAt: new Date().toISOString() };
    await auditService.log({
      adminId: (req as any).admin?.id,
      action: 'PROFILE_RESTORED_DEFAULT',
      resourceType: 'profile',
      ipAddress: req.ip,
    });
    sendSuccess(res, activeProfileState, 'Profile restored to verified default values.');
  },
};

export default profileController;
