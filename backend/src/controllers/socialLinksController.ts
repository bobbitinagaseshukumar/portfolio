import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseAdminClient, getSupabaseClient } from '../database/client';
import { auditService } from '../auth/auditService';

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
  createdAt?: string;
}

const DEFAULT_SOCIALS: SocialLink[] = [
  {
    id: 'soc-1',
    platform: 'GitHub',
    url: 'https://github.com/bobbitinagaseshukumar',
    iconKey: 'github',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'soc-2',
    platform: 'LinkedIn',
    url: 'https://linkedin.com/in/nagaseshukumar',
    iconKey: 'linkedin',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'soc-3',
    platform: 'Email',
    url: 'mailto:nagaseshukumarbobbiti@gmail.com',
    iconKey: 'mail',
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: 'soc-4',
    platform: 'LeetCode',
    url: 'https://leetcode.com',
    iconKey: 'code',
    displayOrder: 4,
    isVisible: true,
  },
];

let activeSocialsState: SocialLink[] = [...DEFAULT_SOCIALS];

export const socialLinksController = {
  /**
   * GET /api/v1/social-links
   * Public: returns visible links ordered by displayOrder.
   */
  getSocialLinks: async (_req: Request, res: Response): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (client) {
        const { data, error } = await client
          .from('profile_social_links')
          .select('*')
          .eq('is_visible', true)
          .order('display_order', { ascending: true });

        if (!error && data && data.length > 0) {
          sendSuccess(res, data, 'Published social links retrieved');
          return;
        }
      }

      const visible = activeSocialsState
        .filter((s) => s.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, visible, 'Social links retrieved');
    } catch {
      sendSuccess(res, activeSocialsState.filter((s) => s.isVisible));
    }
  },

  /**
   * GET /api/v1/social-links/admin
   * Protected: returns all social links for admin editing.
   */
  getAdminSocialLinks: async (_req: Request, res: Response): Promise<void> => {
    sendSuccess(res, activeSocialsState, 'All social links retrieved for management');
  },

  /**
   * POST /api/v1/social-links
   * Protected: Adds a new social link.
   */
  createSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const { platform, url, iconKey, displayOrder, isVisible } = req.body;

      if (!platform || !url) {
        sendError(res, 'Platform name and URL are required.', 'VALIDATION_ERROR', 400);
        return;
      }

      // Basic URL format validation
      if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('mailto:')) {
        sendError(res, 'Valid URL or mailto link is required.', 'INVALID_URL', 400);
        return;
      }

      const newLink: SocialLink = {
        id: `soc-${Date.now()}`,
        platform: String(platform).trim(),
        url: String(url).trim(),
        iconKey: (iconKey || platform).toLowerCase().replace(/[^a-z]/g, ''),
        displayOrder: parseInt(displayOrder, 10) || activeSocialsState.length + 1,
        isVisible: isVisible !== false,
        createdAt: new Date().toISOString(),
      };

      activeSocialsState.push(newLink);

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'SOCIAL_LINK_CREATED',
        resourceType: 'social_links',
        details: { platform: newLink.platform, url: newLink.url },
        ipAddress: req.ip,
      });

      sendSuccess(res, newLink, 'Social link created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_SOCIAL_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/social-links/:id
   * Protected: Updates a social link.
   */
  updateSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const idx = activeSocialsState.findIndex((s) => s.id === id);

      if (idx === -1) {
        sendError(res, 'Social link not found.', 'NOT_FOUND', 404);
        return;
      }

      activeSocialsState[idx] = {
        ...activeSocialsState[idx],
        ...req.body,
      };

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'SOCIAL_LINK_UPDATED',
        resourceType: 'social_links',
        details: { id },
        ipAddress: req.ip,
      });

      sendSuccess(res, activeSocialsState[idx], 'Social link updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_SOCIAL_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/social-links/:id
   * Protected: Removes a social link.
   */
  deleteSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const initialLen = activeSocialsState.length;
      activeSocialsState = activeSocialsState.filter((s) => s.id !== id);

      if (activeSocialsState.length === initialLen) {
        sendError(res, 'Social link not found.', 'NOT_FOUND', 404);
        return;
      }

      await auditService.log({
        adminId: (req as any).admin?.id,
        action: 'SOCIAL_LINK_DELETED',
        resourceType: 'social_links',
        details: { id },
        ipAddress: req.ip,
      });

      sendSuccess(res, { id }, 'Social link deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_SOCIAL_ERROR', 500);
    }
  },
};

export default socialLinksController;
