import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const contactController = {
  submitMessage: (req: Request, res: Response): void => {
    const { name, email, message } = req.body;
    sendSuccess(
      res,
      {
        id: Date.now().toString(),
        name,
        email,
        message,
        receivedAt: new Date().toISOString(),
      },
      'Message received successfully! Thank you for reaching out.',
      201
    );
  },
};

export default contactController;
