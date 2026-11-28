import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const documentsController = {
  getDocuments: (_req: Request, res: Response): void => {
    sendSuccess(res, [], 'Document records retrieved successfully');
  },
};

export default documentsController;
