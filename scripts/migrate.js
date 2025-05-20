#!/usr/bin/env node
/**
 * scripts/migrate.js
 *
 * Usage:
 *   node scripts/migrate.js add <migration_name>
 *   node scripts/migrate.js run
 *
 * Notes:
 * - Assumes your compiled JS lives alongside this script, so that
 *   ../src/lib/core/server/migrate.js exists.
 * - If you’re using TS at runtime, you’ll need to register ts-node or
 *   point this at your compiled output (e.g. dist/…).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function addMigration(rawName) {
  if (!rawName) {
    console.error('Usage: migrate.js add <migration_name>');
    process.exit(1);
  }

  const name = rawName
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');

  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const fileName = `${date}_${name}.sql`;

  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  const filePath = path.join(migrationsDir, fileName);

  await fs.mkdir(migrationsDir, { recursive: true });

  const template = `-- Migration: ${fileName}

-- Write your SQL statements below. The framework will wrap this file in a transaction.
`;

  await fs.writeFile(filePath, template, { flag: 'wx' });
  console.log(`✔ Created migration: ${path.relative(process.cwd(), filePath)}`);
}

async function executeMigrations() {
  try {
    // adjust the relative path here if your compile target is e.g. dist/
    const migrateJsPath = path.resolve(__dirname, '../src/lib/core/server/run-migrations.js');
    const migrateModule = await import(pathToFileURL(migrateJsPath).href);
    const { runMigrations } = migrateModule;
    const addNewDataSourceJsPath = path.resolve(__dirname, './addNewDataSource.js');
    const addNewDataSourceModule = await import(pathToFileURL(addNewDataSourceJsPath).href);
    const { getPgClient } = addNewDataSourceModule;
    const client = await getPgClient();

    await runMigrations(client, console);
    console.log('✔ Migrations run successfully');
  } catch (err) {
    console.error('✖ Migration run failed:', err);
    process.exit(1);
  }
}

async function main() {
  const [, , command, arg] = process.argv;

  switch (command) {
    case 'add':
      await addMigration(arg);
      break;

    case 'run':
      await executeMigrations();
      break;

    default:
      console.error(`Unknown command: ${command}`);
      console.error('Usage: migrate.js <add|run> [migration_name]');
      process.exit(1);
  }
}

main()
  .catch((err) => {
    console.error('✖ Error:', err);
  })
  .finally(() => {
    process.exit(0);
  });
