import express, { Application } from 'express';
import cors from 'cors';
import { getCorsOptions } from './config/cors';
import { serverConfig } from './config/serverConfig';
import { securityHeaders } from './middleware/security';
import { requestId } from './middleware/requestId';
import { requestLogger } from './middleware/requestLogger';
import { generalRateLimiter } from './middleware/rateLimiter';
import { notFoundHandler } from './middleware/notFoundHandler';
import { errorHandler } from './middleware/errorHandler';
import apiRoutes from './routes';

/**
 * Creates and configures the Express application pipeline.
 */
export const createApp = (): Application => {
  const app = express();

  // 1. Trust proxy when deployed behind reverse proxy (Vercel/Render)
  app.set('trust proxy', 1);

  // 2. Security Headers (Helmet)
  app.use(securityHeaders());

  // 3. Cross-Origin Resource Sharing (CORS)
  app.use(cors(getCorsOptions()));

  // 4. Request Body Parsers with Strict Size Limits
  app.use(express.json({ limit: serverConfig.bodyLimit }));
  app.use(express.urlencoded({ extended: true, limit: serverConfig.urlEncodedLimit }));

  // 5. Request Tracking & Logging
  app.use(requestId);
  app.use(requestLogger);

  // 6. Global Rate Limiting
  app.use(generalRateLimiter);

  // 7. Generic Container / Cloud Probe Endpoint
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'Portfolio API' });
  });

  // 8. Mount Main API Routes (/api/v1 and /api)
  app.use('/api', apiRoutes);

  // 9. 404 Catch-All Handler
  app.use(notFoundHandler);

  // 10. Centralized Error Handler
  app.use(errorHandler);

  return app;
};

export default createApp;
