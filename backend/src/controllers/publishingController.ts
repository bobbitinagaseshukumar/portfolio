import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const publishingController = {
  getStatus: (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        isLive: true,
        lastPublishedAt: new Date().toISOString(),
        version: '1.0.0',
      },
      'Publishing status retrieved successfully'
    );
  },
};

export default publishingController;
