import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

function generateChecksum(str) {
  return crypto.createHash('md5').update(str.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

const directory = path.join(process.cwd(), 'migrations');

export async function runMigrations(client, logger) {
  const filePaths = await fs.promises.readdir(directory);
  filePaths.sort();

  const installed_scripts = await client.query(
    'SELECT version, name, checksum FROM wv_migrations ORDER BY version ASC',
  );

  for (const row of installed_scripts.rows) {
    const idx = filePaths.indexOf(`${row.version}_${row.name}.sql`);
    if (idx > -1) {
      const content = await fs.promises.readFile(path.join(directory, `${row.version}_${row.name}.sql`), 'utf-8');
      const checksum = generateChecksum(content);
      if (checksum !== row.checksum) {
        const msg = `Checksum mismatch for migration ${row.version}_${row.name}.sql ${checksum} != ${row.checksum}`;
        logger.error(msg);
        process.exit(1);
      }
      filePaths.splice(idx, 1);
    }
  }

  if (filePaths.length === 0) {
    logger.info('No new migrations to run!');
    return;
  }

  for (const file of filePaths) {
    const parts = file.split('_');
    const version = Number(parts.shift());
    const name = parts.join('_').split('.')[0];
    if (file !== `${version}_${name}.sql`) {
      logger.error(`Invalid migration file: ${file}! Expected ${version}_${name}.sql`);
      process.exit(1);
    }
    const content = await fs.promises.readFile(path.join(directory, file), 'utf-8');
    const start = Date.now();
    logger.info(`Running migration: ${file}`);
    try {
      await client.query(content);
    } catch (error) {
      logger.error(`Migration ${file} failed with error: ${error.message}`);
      process.exit(1);
    }
    const duration = Date.now() - start;
    logger.info(`Migration ${file} completed in ${duration}ms`);
    const checksum = generateChecksum(content);
    await client.query(
      `INSERT INTO wv_migrations(version, name, success, checksum, execution_time)
          VALUES($1, $2, $3, $4, $5)`,
      [version, name, true, checksum, duration],
    );
  }
}
