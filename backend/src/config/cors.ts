import type { CorsOptions } from 'cors';
import { env } from './env';

/**
 * CORS Allowlist & Configuration
 */
export const getCorsOptions = (): CorsOptions => {
  // Allow all origins in test or open mode, or restrict to allowed list
  const allowedOrigins = [
    env.FRONTEND_URL,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'https://portfolio-nine-psi-36jgt5k3h9.vercel.app',
    'https://portfolio-kumar-three.vercel.app',
  ].filter(Boolean);

  return {
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin) {
        return callback(null, true);
      }

      if (env.NODE_ENV === 'development' || env.FRONTEND_URL === '*') {
        return callback(null, true);
      }

      const isAllowed = allowedOrigins.some((allowed) => {
        if (allowed === origin) return true;
        // Allow vercel preview deployments matching portfolio pattern
        if (origin.endsWith('.vercel.app') && origin.includes('portfolio')) return true;
        return false;
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked for origin: ${origin}`));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    credentials: true,
    maxAge: 86400, // 24 hours
  };
};

export default getCorsOptions;
