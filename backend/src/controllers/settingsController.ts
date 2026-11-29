import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { settingsService } from '../services/settingsService';

export const settingsController = {
  getSettings: async (_req: Request, res: Response): Promise<void> => {
    try {
      const settings = await settingsService.getSettings();
      sendSuccess(res, { theme: 'emerald', autoPlayIntro: true, ...settings }, 'Website configuration settings retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message, 'GET_SETTINGS_FAILED', 500);
    }
  },

  updateSettings: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).admin?.email || 'admin';
      const updated = await settingsService.updateSettings(req.body, adminEmail);
      sendSuccess(res, updated, 'Website configuration settings updated successfully');
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_SETTINGS_FAILED', 400);
    }
  },
};

export default settingsController;
