import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const certificationsController = {
  getCertifications: (_req: Request, res: Response): void => {
    sendSuccess(res, [], 'Certifications retrieved successfully');
  },
};

export default certificationsController;
