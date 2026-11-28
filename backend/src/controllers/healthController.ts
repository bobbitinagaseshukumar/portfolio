import { Request, Response } from 'express';
import { env } from '../config/env';
import { serverConfig } from '../config/serverConfig';
import { sendSuccess } from '../utils/response';

export const healthController = {
  getHealth: (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        apiStatus: 'healthy',
        serverStatus: 'running',
        environment: env.NODE_ENV,
        apiVersion: serverConfig.apiVersion,
        uptimeSeconds: Math.floor(process.uptime()),
        service: 'Naga Seshu Kumar Portfolio REST API',
      },
      'API health verified successfully'
    );
  },
};

export default healthController;
