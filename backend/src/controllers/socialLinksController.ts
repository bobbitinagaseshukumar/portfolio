import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { customLinksService } from '../services/customLinksService';
import { auditService } from '../auth/auditService';

export const socialLinksController = {
  /**
   * GET /api/v1/social-links
   * Public: returns visible links, optionally filtered by display location (navbar, hero, footer, contact).
   */
  getSocialLinks: async (req: Request, res: Response): Promise<void> => {
    try {
      const { location } = req.query;
      const links = await customLinksService.getPublicLinks(location ? String(location) : undefined);
      sendSuccess(res, links, 'Visible social and custom links retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_PUBLIC_LINKS_FAILED', 500);
    }
  },

  /**
   * GET /api/v1/social-links/admin
   * Protected: returns all links for admin management.
   */
  getAdminSocialLinks: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search } = req.query;
      const links = await customLinksService.getAllLinks(
        category ? String(category) : undefined,
        search ? String(search) : undefined
      );
      sendSuccess(res, links, 'All links retrieved for management');
    } catch (err: any) {
      sendError(res, err.message, 'GET_ADMIN_LINKS_FAILED', 500);
    }
  },

  /**
   * POST /api/v1/social-links
   * Protected: Adds a new social / custom link.
   */
  createSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const link = await customLinksService.createLink(req.body);
      await auditService.log({
        action: 'CUSTOM_LINK_CREATED',
        resourceType: 'custom_links',
        details: { id: link.id, platform: link.platform, url: link.url },
      });
      sendSuccess(res, link, 'Link created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_LINK_FAILED', 400);
    }
  },

  /**
   * PUT /api/v1/social-links/:id
   * Protected: Updates a social / custom link.
   */
  updateSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const link = await customLinksService.updateLink(req.params.id, req.body);
      await auditService.log({
        action: 'CUSTOM_LINK_UPDATED',
        resourceType: 'custom_links',
        details: { id: link.id, platform: link.platform },
      });
      sendSuccess(res, link, 'Link updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_LINK_FAILED', 400);
    }
  },

  /**
   * DELETE /api/v1/social-links/:id
   * Protected: Deletes a social / custom link.
   */
  deleteSocialLink: async (req: Request, res: Response): Promise<void> => {
    try {
      await customLinksService.deleteLink(req.params.id);
      await auditService.log({
        action: 'CUSTOM_LINK_DELETED',
        resourceType: 'custom_links',
        details: { id: req.params.id },
      });
      sendSuccess(res, null, 'Link deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_LINK_FAILED', 400);
    }
  },

  /**
   * POST /api/v1/social-links/reorder
   * Protected: Reorders links by drag-and-drop.
   */
  reorderLinks: async (req: Request, res: Response): Promise<void> => {
    try {
      const { linkIds } = req.body;
      if (!Array.isArray(linkIds)) {
        sendError(res, 'linkIds array is required', 'VALIDATION_ERROR', 400);
        return;
      }
      await customLinksService.reorderLinks(linkIds);
      sendSuccess(res, null, 'Links reordered successfully');
    } catch (err: any) {
      sendError(res, err.message, 'REORDER_FAILED', 400);
    }
  },

  /**
   * POST /api/v1/social-links/bulk-visibility
   * Protected: Bulk toggle visibility.
   */
  bulkVisibility: async (req: Request, res: Response): Promise<void> => {
    try {
      const { linkIds, isVisible } = req.body;
      if (!Array.isArray(linkIds) || typeof isVisible !== 'boolean') {
        sendError(res, 'linkIds array and isVisible boolean required', 'VALIDATION_ERROR', 400);
        return;
      }
      await customLinksService.bulkUpdateVisibility(linkIds, isVisible);
      sendSuccess(res, null, 'Link visibilities updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'BULK_UPDATE_FAILED', 400);
    }
  },

  /**
   * POST /api/v1/social-links/:id/verify
   * Protected: Verifies if a link is alive or broken.
   */
  verifyLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await customLinksService.verifyLink(req.params.id);
      sendSuccess(res, result, 'Link verification completed');
    } catch (err: any) {
      sendError(res, err.message, 'VERIFY_LINK_FAILED', 400);
    }
  },

  publishLinks: async (_req: Request, res: Response): Promise<void> => {
    try {
      const publishedCount = await customLinksService.publishAllLinks();
      await auditService.log({
        action: 'LINKS_PUBLISHED_LIVE',
        resourceType: 'custom_links',
        details: { publishedCount },
      });
      sendSuccess(res, { publishedCount }, `Published ${publishedCount} link update(s) live`);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish links', 'PUBLISH_LINKS_FAILED', 500);
    }
  },

  /**
   * POST /api/v1/social-links/:id/click
   * Public: Records a link click without tracking PII.
   */
  recordClick: async (req: Request, res: Response): Promise<void> => {
    try {
      const clickCount = await customLinksService.recordClick(req.params.id);
      sendSuccess(res, { clickCount }, 'Click recorded');
    } catch {
      sendSuccess(res, { clickCount: 0 });
    }
  },

  // Categories
  getCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      const categories = await customLinksService.getCategories();
      sendSuccess(res, categories, 'Categories loaded successfully');
    } catch (err: any) {
      sendError(res, err.message, 'GET_CATEGORIES_FAILED', 500);
    }
  },

  createCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const category = await customLinksService.createCategory(req.body);
      sendSuccess(res, category, 'Category created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_CATEGORY_FAILED', 400);
    }
  },

  updateCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const category = await customLinksService.updateCategory(req.params.id, req.body);
      sendSuccess(res, category, 'Category updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_CATEGORY_FAILED', 400);
    }
  },

  deleteCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      await customLinksService.deleteCategory(req.params.id);
      sendSuccess(res, null, 'Category deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_CATEGORY_FAILED', 400);
    }
  },
};

export default socialLinksController;
