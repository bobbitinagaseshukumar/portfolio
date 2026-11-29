import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { analyticsService } from '../services/analyticsService';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const reqId = req.id ? `[${req.id.slice(0, 8)}]` : '';

    // Mask sensitive fields from query or path if any
    const cleanUrl = req.originalUrl.split('?')[0];

    // Asynchronously record API latency metric if it is an API route (excluding health & analytics collector)
    if (
      cleanUrl.startsWith('/api') &&
      !cleanUrl.includes('/analytics/collect') &&
      !cleanUrl.includes('/analytics/vitals') &&
      !cleanUrl.includes('/health')
    ) {
      analyticsService
        .recordPerformanceMetric({
          metricType: 'API_LATENCY',
          value: duration,
          route: cleanUrl,
          deviceType: 'server',
          metadata: { method: req.method, statusCode: res.statusCode },
        })
        .catch(() => {});
    }

    if (env.NODE_ENV !== 'test') {
      console.log(
        `[${new Date().toISOString()}] ${reqId} ${req.method} ${cleanUrl} -> ${res.statusCode} (${duration}ms)`
      );
    }
  });

  next();
};

export default requestLogger;
