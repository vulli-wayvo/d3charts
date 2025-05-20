import { resetTransaction, transaction } from './db';
import type { PoolClient } from 'pg';
import { createUser, type User } from './user';
import logger from './logger';
import { getConfig } from './config';
import { getErrorMessage } from '@/lib/core/common/error';
import { runMigrations } from './run-migrations';

async function install(client: PoolClient): Promise<void> {
  logger.info('Installing migrations...');
  const config = getConfig('install');
  const email = config.init.admin.email;
  const password = config.init.admin.password;
  if (!email || !password) {
    logger.error('config.init.admin must be set!');
    process.exit(1);
  }
  await client.query(`CREATE TABLE IF NOT EXISTS wv_migrations
  (
      version bigint NOT NULL,
      name character varying(120) NOT NULL,
      installed_on timestamp with time zone NOT NULL DEFAULT now(),
      success boolean NOT NULL,
      checksum text NOT NULL,
      execution_time bigint NOT NULL,
      CONSTRAINT wv_migrations_pk PRIMARY KEY (version, name)
  )`);
  await runMigrations(client, logger);
  const user: User = {
    id: 'admin',
    userName: 'admin',
    userId: 1000,
    email,
    displayName: 'Admin',
    passwordHash: password,
    failedLoginAttempts: 0,
    previousPasswordHashes: [],
    settings: { clientId: 'C2504-WAYVO', theme: 'light' },
  };
  await createUser(client, user);
}

export async function migrate(): Promise<void> {
  transaction(async (client) => {
    try {
      await client.query('SELECT * FROM wv_migrations WHERE 1 = 2');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code !== '42P01') {
        logger.error(`Migration failed with error: ${getErrorMessage(error)}`);
        process.exit(1);
      }
      await resetTransaction(client);
      await install(client);
      return;
    }

    runMigrations(client, logger);
  });
}
