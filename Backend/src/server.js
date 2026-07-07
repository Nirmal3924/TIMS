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

// Initialize Socket.io
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  }
});

// Expose io instance to express app
app.set('io', io);

io.on('connection', (socket) => {
  logger.info(`Socket client connected: ${socket.id}`);
  
  socket.on('join_batch', (batchId) => {
    socket.join(`batch_${batchId}`);
    logger.info(`Socket client ${socket.id} joined room: batch_${batchId}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket client disconnected: ${socket.id}`);
  });
});


const startServer = async () => {
  try {
    const gateway = await initializeGateway();

    server.listen(PORT, () => {
      logger.blank();
      logger.server(`${'━'.repeat(50)}`);
      logger.server(`  TIMS Backend Server`);
      logger.server(`${'━'.repeat(50)}`);
      logger.blank();
      logger.info(`Environment   →  ${NODE_ENV}`);
      logger.info(`Port          →  ${PORT}`);
      logger.info(`API URL       →  http://localhost:${PORT}/api/v1`);
      logger.info(`Database      →  ${gateway.database?.connected ? 'Connected' : 'Disconnected'}`);
      logger.info(`Routes        →  ${gateway.modules} modules loaded`);
      logger.blank();
      logger.server(`${'━'.repeat(50)}`);
      logger.server(`  Ready and accepting connections`);
      logger.server(`${'━'.repeat(50)}`);
      logger.blank();

      // Start scheduled messages cron processor (every 60 seconds)
      const communicationService = require('./services/communication.service');
      setInterval(() => {
        communicationService.processScheduledMessages().catch((err) => {
          logger.error('Scheduled messages:', err.message);
        });
      }, 60000);
    });
  } catch (error) {
    logger.error('Server failed to start:', error.message);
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
