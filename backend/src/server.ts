import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}

import { createApp } from './app';
import { env } from './config/env';
import { serverConfig } from './config/serverConfig';
import { initDatabaseSchemas } from './database/schemaInit';

const app = createApp();

// Initialize all required database schemas non-blockingly on server boot
initDatabaseSchemas().catch((err) => {
  console.warn('[Schema Init Warning]:', err?.message);
});

const server = app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`🚀 Naga Seshu Kumar Portfolio REST API`);
  console.log(`📡 Port:              ${env.PORT}`);
  console.log(`🌍 Environment:       ${env.NODE_ENV}`);
  console.log(`🔗 API v1 Base:       http://localhost:${env.PORT}${serverConfig.apiPrefix}`);
  console.log(`🩺 Health Check:      http://localhost:${env.PORT}${serverConfig.apiPrefix}/health`);
  console.log(`=======================================================`);
});

// Graceful Shutdown
const handleShutdown = (signal: string) => {
  console.log(`\n[${signal}] Received shutdown signal. Closing HTTP server gracefully...`);
  server.close(() => {
    console.log('HTTP server closed cleanly. Process exiting.');
    process.exit(0);
  });

  // Force exit after 10s if connections refuse to close
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

export default server;
