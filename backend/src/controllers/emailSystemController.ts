import { Request, Response } from 'express';
import { emailSystemService } from '../modules/emailSystem/emailSystemService';

export const emailSystemController = {
  // 1. Dashboard Stats
  async getDashboard(req: Request, res: Response) {
    try {
      const stats = await emailSystemService.getDashboardStats();
      return res.json({ success: true, data: stats });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 2. Templates
  async getTemplates(req: Request, res: Response) {
    try {
      const { category } = req.query;
      const templates = await emailSystemService.getTemplates(category as string);
      return res.json({ success: true, data: templates });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async getTemplateById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tpl = await emailSystemService.getTemplateById(id);
      if (!tpl) {
        return res.status(404).json({ success: false, error: 'Template not found' });
      }
      return res.json({ success: true, data: tpl });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async updateTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updated = await emailSystemService.updateTemplate(id, req.body);
      return res.json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async toggleTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { isEnabled } = req.body;
      const updated = await emailSystemService.toggleTemplate(id, Boolean(isEnabled));
      return res.json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async previewTemplate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const preview = await emailSystemService.previewTemplate(id, req.body?.variables || {});
      return res.json({ success: true, data: preview });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async sendTestEmail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { recipient, variables } = req.body;
      if (!recipient) {
        return res.status(400).json({ success: false, error: 'Recipient email is required.' });
      }
      const result = await emailSystemService.sendTestEmail(id, recipient, variables || {});
      return res.json({ success: true, data: result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 3. Logs
  async getLogs(req: Request, res: Response) {
    try {
      const limit = Number(req.query.limit) || 50;
      const offset = Number(req.query.offset) || 0;
      const status = req.query.status as string;
      const logs = await emailSystemService.getEmailLogs(limit, offset, status);
      return res.json({ success: true, data: logs });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async retryLog(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await emailSystemService.retryFailedEmail(id);
      return res.json({ success: true, data: result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 4. Subscribers
  async getSubscribers(req: Request, res: Response) {
    try {
      const search = req.query.search as string;
      const status = req.query.status as string;
      const subscribers = await emailSystemService.getSubscribers(search, status);
      return res.json({ success: true, data: subscribers });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async subscribePublic(req: Request, res: Response) {
    try {
      const { email, fullName, preferences, source } = req.body;
      if (!email || !email.includes('@')) {
        return res.status(400).json({ success: false, error: 'A valid email address is required.' });
      }
      const result = await emailSystemService.addSubscriber(email, fullName, preferences, source);
      return res.json({ success: true, ...result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async confirmSubscriberPublic(req: Request, res: Response) {
    try {
      const token = (req.query.token as string) || (req.body?.token as string);
      if (!token) {
        return res.status(400).send('<h1>Invalid Confirmation Link</h1>');
      }
      const result = await emailSystemService.confirmSubscriber(token);
      if (!result.success) {
        return res.status(400).send(`
          <div style="font-family: sans-serif; text-align: center; padding: 60px 20px;">
            <h2 style="color: #DC2626;">Invalid or Expired Link</h2>
            <p style="color: #6B7280;">This confirmation link is invalid or has already been used.</p>
            <a href="https://portfolio-3v5j.onrender.com" style="color: #315EFB;">Return to Portfolio</a>
          </div>
        `);
      }
      return res.send(`
        <div style="font-family: sans-serif; text-align: center; padding: 60px 20px;">
          <h2 style="color: #111827;">Subscription Confirmed!</h2>
          <p style="color: #4B5563;">Thank you for confirming. You are now subscribed to Naga Seshu Kumar's engineering insights.</p>
          <a href="https://portfolio-3v5j.onrender.com" style="display: inline-block; padding: 12px 24px; background: #111827; color: #fff; text-decoration: none; border-radius: 6px; margin-top: 16px;">Return to Portfolio &rarr;</a>
        </div>
      `);
    } catch (err: any) {
      return res.status(500).send('<h1>Server Error during confirmation</h1>');
    }
  },

  async unsubscribePublic(req: Request, res: Response) {
    try {
      const token = (req.query.token as string) || (req.body?.token as string);
      if (!token) {
        return res.status(400).send('<h1>Invalid Unsubscribe Link</h1>');
      }
      const result = await emailSystemService.unsubscribeSubscriber(token);
      if (!result.success) {
        return res.status(400).send(`
          <div style="font-family: sans-serif; text-align: center; padding: 60px 20px;">
            <h2 style="color: #DC2626;">Unable to Unsubscribe</h2>
            <p style="color: #6B7280;">This unsubscribe link was already processed or is invalid.</p>
          </div>
        `);
      }
      return res.send(`
        <div style="font-family: sans-serif; text-align: center; padding: 60px 20px;">
          <h2 style="color: #111827;">You have been unsubscribed</h2>
          <p style="color: #4B5563;">You will no longer receive newsletter broadcasts. We appreciate the time you spent with us.</p>
          <a href="https://portfolio-3v5j.onrender.com" style="color: #315EFB; text-decoration: underline;">Return to Portfolio</a>
        </div>
      `);
    } catch (err: any) {
      return res.status(500).send('<h1>Server Error during unsubscription</h1>');
    }
  },

  async deleteSubscriber(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await emailSystemService.deleteSubscriber(id);
      return res.json({ success: true, message: 'Subscriber removed' });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 5. Inquiries
  async getInquiries(req: Request, res: Response) {
    try {
      const type = req.query.type as string;
      const status = req.query.status as string;
      const inquiries = await emailSystemService.getInquiries(type, status);
      return res.json({ success: true, data: inquiries });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async submitInquiryPublic(req: Request, res: Response) {
    try {
      const { name, email, message, inquiryType, subject, organization, budget, timeline, rating } = req.body;
      const cleanName = typeof name === 'string' ? name.trim() : '';
      const cleanEmail = typeof email === 'string' ? email.trim() : '';
      const cleanMessage = typeof message === 'string' ? message.trim() : '';

      if (cleanName && cleanName.length < 2) {
        return res.status(400).json({ success: false, error: 'Name must be at least 2 characters.' });
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
      }
      if (!cleanMessage || cleanMessage.length < 5) {
        return res.status(400).json({ success: false, error: 'Message must be at least 5 characters.' });
      }

      const record = await emailSystemService.createInquiry({
        name: cleanName || 'Portfolio Visitor',
        email: cleanEmail,
        message: cleanMessage,
        inquiryType: inquiryType || 'contact',
        subject: (typeof subject === 'string' && subject.trim()) || 'Portfolio Inquiry',
        organization,
        budget,
        timeline,
        rating,
      });
      return res.json({
        success: true,
        data: record,
        message: 'Your inquiry has been received. A confirmation email has been dispatched to your address.',
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async updateInquiryStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updated = await emailSystemService.updateInquiryStatus(id, status);
      return res.json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 6. Settings
  async getSettings(req: Request, res: Response) {
    try {
      const settings = await emailSystemService.getEmailSettings();
      return res.json({ success: true, data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  async updateSettings(req: Request, res: Response) {
    try {
      const settings = await emailSystemService.updateEmailSettings(req.body);
      return res.json({ success: true, data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },

  // 7. Digests
  async triggerDigest(req: Request, res: Response) {
    try {
      const { type } = req.body;
      const result = await emailSystemService.triggerDigest(type === 'weekly' ? 'weekly' : 'daily');
      return res.json({ success: true, data: result });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  },
};
