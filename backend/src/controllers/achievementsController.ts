import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

const DEFAULT_ACHIEVEMENTS = [
  {
    id: '1',
    title: 'Academic Excellence in Computer Science & Machine Learning',
    description: 'Maintained 9.2 CGPA at Vignan Lara Institute of Technology & Science.',
    year: '2025 - Present',
  },
];

export const achievementsController = {
  getAchievements: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_ACHIEVEMENTS, 'Achievements retrieved successfully');
  },
};

export default achievementsController;
