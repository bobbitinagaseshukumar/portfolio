import express, { Application } from 'express';
import cors from 'cors';
import config from './config';
import { requestLogger } from './middleware/requestLogger';
import { notFoundHandler } from './middleware/notFoundHandler';
import { errorHandler } from './middleware/errorHandler';
import apiRoutes from './routes';

export const createApp = (): Application => {
  const app = express();

  // CORS Configuration
  app.use(
    cors({
      origin: config.frontendUrl === '*' ? true : [config.frontendUrl],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    })
  );

  // Body Parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Basic Request Logging
  app.use(requestLogger);

  // Mount API Routes under /api
  app.use('/api', apiRoutes);

  // Also expose root /health for generic container/Render probes
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Portfolio API' });
  });

  // 404 Handler
  app.use(notFoundHandler);

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
};

export default createApp;
