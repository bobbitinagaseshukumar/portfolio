import { createApp } from './app';
import config from './config';

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`===============================================`);
  console.log(`🚀 Seshu Kumar Portfolio API Server Started!`);
  console.log(`📡 Port:        ${config.port}`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Health Check: http://localhost:${config.port}/api/health`);
  console.log(`===============================================`);
});

// Graceful Shutdown
const handleShutdown = (signal: string) => {
  console.log(`\n[${signal}] Received shutdown signal. Closing HTTP server gracefully...`);
  server.close(() => {
    console.log('HTTP server closed cleanly. Process exiting.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

export default server;
