import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

// Verified default portfolio data for Naga Seshu Kumar (B.Tech CSM 2029, CGPA 9.2)
const DEFAULT_PROFILE = {
  name: 'Naga Seshu Kumar',
  role: 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  about:
    'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Specializing in modern web applications, scalable architectures, and 3D web technologies.',
  location: 'Andhra Pradesh, India',
  email: 'nagaseshukumarbobbiti@gmail.com',
  github: 'https://github.com/bobbitinagaseshukumar',
  linkedin: 'https://linkedin.com',
  college: 'Vignan Lara Institute of Technology & Science',
  degree: 'B.Tech — CSM (Computer Science & Machine Learning)',
  cgpa: '9.2',
  graduationYear: '2029',
};

export const profileController = {
  getProfile: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_PROFILE, 'Profile retrieved successfully');
  },
  updateProfile: (req: Request, res: Response): void => {
    sendSuccess(res, { ...DEFAULT_PROFILE, ...req.body }, 'Profile updated successfully');
  },
};

export default profileController;
