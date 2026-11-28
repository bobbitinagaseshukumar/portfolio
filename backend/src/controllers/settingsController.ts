import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const settingsController = {
  getSettings: (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        theme: 'emerald',
        autoPlayIntro: true,
        audioEnabledByDefault: true,
        shakeIntensity: 100,
        debrisDensity: 'High (120 rocks)',
      },
      'Website configuration settings retrieved successfully'
    );
  },
};

export default settingsController;
