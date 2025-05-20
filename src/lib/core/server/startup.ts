import logger from '@/lib/core/server/logger';
import { migrate } from './migrate';
import { startListener } from './listener';

export default async function startup() {
  await migrate();

  logger.info(`Starting up on pid ${process.pid}`);
  // defer to finish initializing
  setTimeout(() => {
    startListener();
  }, 300);
}
