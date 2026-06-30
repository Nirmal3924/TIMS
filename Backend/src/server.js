// TIMS Backend Server
const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');
const logger = require('./utils/logger');
const { initializeGateway, shutdownGateway } = require('./routes');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = http.createServer(app);

const startServer = async () => {
  try {
    const gateway = await initializeGateway();

    server.listen(PORT, () => {
      logger.info('='.repeat(60));
      logger.info('TIMS Backend Server Started Successfully');
      logger.info('='.repeat(60));
      logger.info(`Environment: ${NODE_ENV}`);
      logger.info(`Port: ${PORT}`);
      logger.info(`API URL: http://localhost:${PORT}/api/v1`);
      logger.info(`Health Check: http://localhost:${PORT}/api/v1/health`);
      logger.info(`Gateway Status: http://localhost:${PORT}/api/v1/status`);
      logger.info(`Database: ${gateway.database?.status || 'connected'}`);
      logger.info(`Route Modules: ${gateway.modules}`);
      logger.info('='.repeat(60));

      // Start scheduled messages cron processor (every 60 seconds)
      const communicationService = require('./services/communication.service');
      setInterval(() => {
        communicationService.processScheduledMessages().catch((err) => {
          logger.error('Failed to process scheduled messages:', err.message);
        });
      }, 60000);

      logger.info(`Started at: ${new Date().toLocaleString()}`);
      logger.info('='.repeat(60));
    });
  } catch (error) {
    logger.error('Failed to initialize API gateway or database sync:', error.message);
    process.exit(1);
  }
};

const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received: closing HTTP server`);
  server.close(async () => {
    await shutdownGateway();
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

startServer();

// Trigger reload after database schema migration (updated)
module.exports = server;
