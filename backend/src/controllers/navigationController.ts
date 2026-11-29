import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { navigationService } from '../services/navigationService';

export const navigationController = {
  getPublicNav: async (_req: Request, res: Response): Promise<void> => {
    try {
      const items = await navigationService.getPublicNavItems();
      sendSuccess(res, items, 'Public navigation items retrieved');
    } catch (err: any) {
      sendError(res, err.message, 'GET_PUBLIC_NAV_FAILED', 500);
    }
  },

  getAllNav: async (_req: Request, res: Response): Promise<void> => {
    try {
      const items = await navigationService.getAllNavItems();
      sendSuccess(res, items, 'All navigation items retrieved for admin');
    } catch (err: any) {
      sendError(res, err.message, 'GET_ALL_NAV_FAILED', 500);
    }
  },

  createNavItem: async (req: Request, res: Response): Promise<void> => {
    try {
      const item = await navigationService.createNavItem(req.body);
      sendSuccess(res, item, 'Navigation item created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'CREATE_NAV_FAILED', 400);
    }
  },

  updateNavItem: async (req: Request, res: Response): Promise<void> => {
    try {
      const item = await navigationService.updateNavItem(req.params.id, req.body);
      sendSuccess(res, item, 'Navigation item updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_NAV_FAILED', 400);
    }
  },

  deleteNavItem: async (req: Request, res: Response): Promise<void> => {
    try {
      await navigationService.deleteNavItem(req.params.id);
      sendSuccess(res, null, 'Navigation item deleted successfully');
    } catch (err: any) {
      sendError(res, err.message, 'DELETE_NAV_FAILED', 400);
    }
  },

  reorderNavItems: async (req: Request, res: Response): Promise<void> => {
    try {
      const { itemIds } = req.body;
      if (!Array.isArray(itemIds)) {
        sendError(res, 'itemIds array is required', 'VALIDATION_ERROR', 400);
        return;
      }
      await navigationService.reorderNavItems(itemIds);
      sendSuccess(res, null, 'Navigation items reordered successfully');
    } catch (err: any) {
      sendError(res, err.message, 'REORDER_NAV_FAILED', 400);
    }
  },

  bulkVisibility: async (req: Request, res: Response): Promise<void> => {
    try {
      const { itemIds, isVisible } = req.body;
      if (!Array.isArray(itemIds) || typeof isVisible !== 'boolean') {
        sendError(res, 'itemIds array and isVisible boolean required', 'VALIDATION_ERROR', 400);
        return;
      }
      await navigationService.bulkUpdateVisibility(itemIds, isVisible);
      sendSuccess(res, null, 'Navigation visibility updated');
    } catch (err: any) {
      sendError(res, err.message, 'BULK_NAV_VISIBILITY_FAILED', 400);
    }
  },
};
