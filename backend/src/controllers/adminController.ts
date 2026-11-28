import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const adminController = {
  getOverview: (req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        admin: req.admin,
        totalVisitors: 1,
        totalMessages: 0,
        publishedSections: 11,
        engineStatus: '3D Engine Operational',
      },
      'Admin statistics retrieved successfully'
    );
  },
};

export default adminController;
