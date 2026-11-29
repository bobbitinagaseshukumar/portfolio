import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';
import { DatabaseService } from '../database';
import { emailService } from '../auth/emailService';

export const contactController = {
  submitMessage: async (req: Request, res: Response): Promise<void> => {
    const { name, email, subject, message } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await DatabaseService.recordContactMessage({
      name,
      email,
      subject: subject || 'Portfolio Contact Inquiry',
      message,
      ip_address: ipAddress,
      user_agent: userAgent,
    });

    // Notify administrator in background
    emailService.sendContactNotification({ name, email, subject, message }).catch((err) => {
      console.warn('[Contact Email Warning] Failed to dispatch admin notification:', err.message);
    });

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
