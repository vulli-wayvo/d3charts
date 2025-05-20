'use server';

import pg, { type QueryResult } from 'pg';
import { getConfig } from './config';
import logger from './logger';
import { getErrorMessage } from '../common/error';
import { getRetryTimeout, RETRY_ATTEMPTS } from './listener';
const { Pool } = pg;
const types = pg.types;
import fs from 'node:fs';
import type { ConnectionOptions } from 'node:tls';

types.setTypeParser(types.builtins.NUMERIC, Number.parseFloat);
types.setTypeParser(types.builtins.INT8, Number.parseInt);
types.setTypeParser(types.builtins.INT4, Number.parseInt);
types.setTypeParser(types.builtins.INT2, Number.parseInt);
types.setTypeParser(types.builtins.FLOAT8, Number.parseFloat);
types.setTypeParser(types.builtins.FLOAT4, Number.parseFloat);

declare global {
  var _pool: pg.Pool | undefined;
}

function getPool() {
  if (globalThis._pool) {
    return globalThis._pool;
  }
  const dbUrl = getConfig('db').dbUrl;
  const url = new URL(dbUrl);
  url.password = '*****';
  logger.info(`Creating DB Pool with URL: ${url.toString()}`);

  const { PG_SSL_CA, PG_SSL_CERT, PG_SSL_KEY } = process.env;

  let ssl: ConnectionOptions | undefined;
  if (PG_SSL_CA && PG_SSL_CERT && PG_SSL_KEY) {
    ssl = {
      rejectUnauthorized: false,
      ca: fs.readFileSync(PG_SSL_CA).toString(),
      cert: fs.readFileSync(PG_SSL_CERT).toString(),
      key: fs.readFileSync(PG_SSL_KEY).toString(),
    };
  } else {
    logger.warn('No SSL credentials provided, skipping SSL configuration');
    ssl = {
      rejectUnauthorized: false,
    };
  }

  globalThis._pool = new Pool({
    connectionString: dbUrl,
    ssl,
    max: 20,
    idleTimeoutMillis: 120000,
    connectionTimeoutMillis: 60000,
    application_name: `wayvo-server-${process.pid}`,
  });
  return globalThis._pool;
}

export interface PoolStatus {
  idleCount: number;
  totalCount: number;
  expiredCount: number;
  waitingCount: number;
  listenerCount: number;
}

export async function getPoolStatus(): Promise<PoolStatus> {
  const pool = getPool();
  const { idleCount, totalCount, expiredCount, waitingCount } = pool;
  return { idleCount, totalCount, expiredCount, waitingCount, listenerCount: pool.listenerCount('wayvo_events') };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const executeQuery = async <T extends object>(text: string, params: any[]): Promise<QueryResult<T>> => {
  const client = await getPool().connect();
  try {
    return execute<T>(client, text, params);
  } finally {
    client.release();
  }
};

export const execute = async <T extends object>(
  client: pg.PoolClient,
  text: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params: any[],
): Promise<QueryResult<T>> => {
  const start = Date.now();
  try {
    const res = await client.query<T>(text, params);
    return res;
  } catch (e) {
    const duration = Date.now() - start;
    logger.debug('error executing query', {
      text,
      params,
      duration,
      error: (e as Error).message,
    });
    throw e;
  }
};

export const newClient = async () => {
  const client = await getPool().connect();
  return client;
};

export const transaction = async <Output>(callback: (_client: pg.PoolClient) => Promise<Output>) => {
  let attempt = 1;
  while (attempt < RETRY_ATTEMPTS) {
    try {
      const client = await getPool().connect();
      try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    } catch (e) {
      logger.error('Error getting db connection:', getErrorMessage(e));
      await new Promise((resolve) => setTimeout(resolve, getRetryTimeout(attempt++)));
    }
  }
  process.exit(1);
};

export async function resetTransaction(client: pg.PoolClient): Promise<void> {
  await client.query('ROLLBACK');
  await client.query('BEGIN');
}
