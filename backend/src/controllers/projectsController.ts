import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';

const DEFAULT_PROJECTS = [
  {
    id: '1',
    title: 'Real-Time 3D Hulk Ground Smash Cinematic Portfolio',
    description: 'Full-screen 3D WebGL ground smash intro with procedural physics debris and camera trauma.',
    githubUrl: 'https://github.com/bobbitinagaseshukumar/portfolio',
    category: 'Creative Engineering',
    tech: ['Three.js', 'React', 'TypeScript', 'GLSL', 'Web Audio API'],
  },
  {
    id: '2',
    title: 'Full-Stack Developer CMS & Admin Portal',
    description: 'Multi-tier content management system with Supabase backend, real-time 3D background, and dynamic theme controls.',
    githubUrl: 'https://github.com/bobbitinagaseshukumar',
    category: 'Full-Stack Web',
    tech: ['Node.js', 'Express', 'React', 'Supabase', 'Tailwind CSS'],
  },
];

export const projectsController = {
  getProjects: (_req: Request, res: Response): void => {
    sendSuccess(res, DEFAULT_PROJECTS, 'Projects showcase retrieved successfully');
  },
};

export default projectsController;
