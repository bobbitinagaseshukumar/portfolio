import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

export const resumeController = {
  getResume: (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        fullName: 'Naga Seshu Kumar',
        degree: 'B.Tech — CSM',
        college: 'Vignan Lara Institute of Technology & Science',
        cgpa: '9.2',
        graduationYear: '2029',
        skills: ['Python', 'Java', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Three.js'],
        downloadUrl: '/assets/resume.pdf',
      },
      'Resume data retrieved successfully'
    );
  },
};

export default resumeController;
