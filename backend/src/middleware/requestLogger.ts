import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const reqId = req.id ? `[${req.id.slice(0, 8)}]` : '';

    // Mask sensitive fields from query or path if any
    const cleanUrl = req.originalUrl.split('?')[0];

    if (env.NODE_ENV !== 'test') {
      console.log(
        `[${new Date().toISOString()}] ${reqId} ${req.method} ${cleanUrl} -> ${res.statusCode} (${duration}ms)`
      );
    }
  });

  next();
};

export default requestLogger;
