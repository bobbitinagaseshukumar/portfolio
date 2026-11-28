import { Request, Response } from 'express';

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    status: 'fail',
    error: 'Route not found',
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  });
};
