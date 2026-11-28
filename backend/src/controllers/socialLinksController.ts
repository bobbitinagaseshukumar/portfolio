import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

const DEFAULT_SOCIALS = [
  { platform: 'GitHub', url: 'https://github.com/bobbitinagaseshukumar' },
  { platform: 'LinkedIn', url: 'https://linkedin.com' },
  { platform: 'Email', url: 'mailto:nagaseshukumarbobbiti@gmail.com' },
];

export const socialLinksController = {
  getSocialLinks: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_SOCIALS, 'Social links retrieved successfully');
  },
};

export default socialLinksController;
