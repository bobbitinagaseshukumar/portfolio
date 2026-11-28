import { Request, Response } from 'express';
import config from '../config';

export const healthController = {
  getHealth: (_req: Request, res: Response): void => {
    res.status(200).json({
      status: 'ok',
      service: 'Naga Seshu Kumar Portfolio API',
      environment: config.nodeEnv,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  },
};
