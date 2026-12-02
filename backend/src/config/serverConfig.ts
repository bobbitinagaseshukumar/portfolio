import { env } from './env';

export const serverConfig = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  apiVersion: 'v1',
  apiPrefix: '/api/v1',
  bodyLimit: '25mb',
  urlEncodedLimit: '25mb',
  rateLimits: {
    general: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 300, // Max 300 requests per window
    },
    sensitive: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 15, // Max 15 submissions per hour
    },
  },
};

export default serverConfig;
