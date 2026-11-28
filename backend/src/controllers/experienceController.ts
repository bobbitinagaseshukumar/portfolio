import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const experienceController = {
  getExperience: (_req: Request, res: Response): void => {
    sendSuccess(res, [], 'Experience records retrieved successfully');
  },
};

export default experienceController;
