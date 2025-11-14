import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';

const server = app.listen(env.PORT, () => {
  logger.info(`🚀 Server ready on port ${env.PORT}`);
});

const shutdownSignals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGQUIT'];

shutdownSignals.forEach((signal) => {
  process.on(signal, () => {
    logger.info({ signal }, 'Shutting down gracefully');
    server.close(async () => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });
});


