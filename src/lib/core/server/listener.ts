import type { PoolClient } from 'pg';
import { newClient } from './db';
import cache from '@/lib/cache';
import logger from './logger';
import { getErrorMessage } from '../common/error';

export const RETRY_ATTEMPTS = 30;
export const RETRY_BASE_DELAY = 1;
export const RETRY_MAX_DELAY = 120;

/**
 * Calculates a timeout in seconds based on the retry attempt number.
 * Uses exponential back-off and caps the delay at a specified maximum.
 *
 * @param attempt - The current retry attempt number (starting from 0)
 * @param baseDelay - The starting delay in seconds (default is 1 second)
 * @param maxDelay - The maximum delay in seconds (default is 60 seconds)
 * @returns The calculated timeout in seconds.
 */
export function getRetryTimeout(attempt: number): number {
  // Exponential backoff: delay = baseDelay * 2^attempt
  const delay = RETRY_BASE_DELAY * Math.pow(2, attempt);

  // Return the delay capped at the maximum delay value
  return Math.min(delay, RETRY_MAX_DELAY) * 1000;
}

let client: PoolClient | null = null;
let attempt = 1;

export async function startListener() {
  try {
    client = await newClient();

    // Listen for errors on the client
    client.on('error', (err) => {
      logger.error('PostgreSQL client error:', err);
      // Clean up and reconnect when an error occurs
      cleanupAndReconnect();
    });

    // Optional: listen for the "end" event if the connection closes unexpectedly
    client.on('end', () => {
      logger.warn('PostgreSQL connection ended');
      cleanupAndReconnect();
    });

    // Start listening on the desired channel
    await client.query('LISTEN wayvo_events');
    logger.info('Listening for notifications on "wayvo_events"...');

    client.on('notification', (msg) => {
      logger.info('Notification received:', msg.payload);
      cache.incrementCounter('listener');
      // Process the notification as needed
    });
  } catch (err) {
    logger.error('Error connecting to PostgreSQL:', getErrorMessage(err));
    if (attempt < RETRY_ATTEMPTS) {
      setTimeout(startListener, getRetryTimeout(attempt++));
    } else {
      logger.error('Max retry attempts reached. Giving up.');
      process.exit(1);
    }
  }
}

async function cleanupAndReconnect() {
  logger.info('Cleaning up and reconnecting...');
  try {
    // Attempt to close the existing client connection gracefully
    client?.release();
    client = null;
  } catch (e) {
    logger.error('Error during cleanup:', e);
  }
  setTimeout(startListener, getRetryTimeout(attempt++));
}
