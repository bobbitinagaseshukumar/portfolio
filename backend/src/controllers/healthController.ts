import { Request, Response } from 'express';
import { env } from '../config/env';
import { serverConfig } from '../config/serverConfig';
import { sendSuccess } from '../utils/response';
import { DatabaseService, type DatabaseHealth } from '../database';

export const healthController = {
  getHealth: async (_req: Request, res: Response): Promise<void> => {
    let dbHealth: DatabaseHealth = { connected: false, mode: 'local_fallback', details: 'Initialized' };
    try {
      dbHealth = await DatabaseService.checkConnection();
    } catch {
      // Local fallback active
    }

    sendSuccess(
      res,
      {
        apiStatus: 'healthy',
        serverStatus: 'running',
        environment: env.NODE_ENV,
        apiVersion: serverConfig.apiVersion,
        uptimeSeconds: Math.floor(process.uptime()),
        service: 'Naga Seshu Kumar Portfolio REST API',
        database: {
          connected: dbHealth.connected,
          mode: dbHealth.mode,
        },
      },
      'API and database health verified successfully'
    );
  },
};

export default healthController;
