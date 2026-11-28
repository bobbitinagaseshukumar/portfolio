import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

const DEFAULT_SKILLS = [
  { id: '1', name: 'Python', category: 'Programming Languages', proficiency: 90, level: 'Advanced' },
  { id: '2', name: 'Java', category: 'Programming Languages', proficiency: 85, level: 'DSA & OOP' },
  { id: '3', name: 'JavaScript', category: 'Programming Languages', proficiency: 90, level: 'ES6+ Async' },
  { id: '4', name: 'React', category: 'Frontend', proficiency: 92, level: 'Modern Hooks' },
  { id: '5', name: 'Node.js', category: 'Backend', proficiency: 85, level: 'REST APIs' },
  { id: '6', name: 'SQL & PostgreSQL', category: 'Database', proficiency: 88, level: 'Relational' },
  { id: '7', name: 'Three.js / WebGL', category: 'Creative Tech', proficiency: 86, level: '3D Graphics' },
];

export const skillsController = {
  getSkills: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_SKILLS, 'Skills inventory retrieved successfully');
  },
};

export default skillsController;
