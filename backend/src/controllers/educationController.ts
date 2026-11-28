import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

const DEFAULT_EDUCATION = [
  {
    institution: 'Vignan Lara Institute of Technology & Science',
    degree: 'B.Tech in Computer Science and Machine Learning (CSM)',
    year: '2025 - 2029 (Expected)',
    score: 'CGPA: 9.2',
    description:
      'Specializing in Data Structures, Machine Learning algorithms, Modern Web Architecture, and Scalable Software Systems.',
  },
];

export const educationController = {
  getEducation: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_EDUCATION, 'Education history retrieved successfully');
  },
};

export default educationController;
