/* Copyright (c) 2024-present Wayvo Corp. */

import { checkbox, input, select } from '@inquirer/prompts';
import chalk from 'chalk';
import { program } from 'commander';
import figlet from 'figlet';
import { default as tgl } from 'inquirer-toggle';
import { camelCase, startCase, kebabCase } from 'lodash-es';
import ora from 'ora';
// import { execSync } from 'child_process';
import { addNewDataSource, canBePrimaryKey, getColumnDefinitions, mkDirs, syncDataSource } from './addNewDataSource.js';

// function hasUncommittedChanges() {
//   try {
//     // Checks for unstaged or uncommitted changes
//     const status = execSync('git status --porcelain').toString().trim();
//     return status.length > 0;
//   } catch (error) {
//     console.error('Error executing git command:', error);
//     process.exit(1);
//   }
// }

program
  .version('1.0.0')
  .description(
    `Adds a new data source for the given table or syncs an existing one.

    Example usage: 
    - Create new: pnpm ds wv_users Users
    - Sync existing: pnpm ds --sync COPWorkRequests
  `,
  )
  .option('--sync <datasourceId>', 'Sync an existing data source with the database schema')
  .action(async (options) => {
    // if (hasUncommittedChanges()) {
    //   console.error(chalk.red('You have uncommitted changes. Please commit or stash them before running this script.'));
    //   process.exit(1);
    // }
    console.info(chalk.yellow(figlet.textSync('wayvo', { horizontalLayout: 'full' })));

    if (options.sync) {
      // Sync mode
      const spinner = ora(`Syncing data source ${options.sync}...`).start();
      try {
        await syncDataSource(options.sync);
        spinner.succeed(chalk.green('Sync completed successfully!'));
      } catch (error) {
        spinner.fail(chalk.red(`Failed to sync: ${error.message}`));
      }
      return;
    }

    // Create new mode
    const moduleCode = await input({
      message: 'Provide a module code (e.g. cop, core, etc.) (leave blank for none)',
      default: 'cop',
    });

    const schemaName = await input({
      message: 'Enter the schema name (leave blank for default)',
      validate: (value) => {
        if (!value || value.trim() === '') return 'Schema name is required';
        return true;
      },
      default: 'default',
    });
    const tableName = await input({
      message: 'What is the name of the table you want to add?',
      validate: (value) => {
        if (!value || value.trim() === '') return 'Table name is required';
        return true;
      },
      default: 'wv_users',
    });
    const spinner = ora(`Fetching columns for table ${tableName}...`).start(); // Start the spinner
    const columns = await getColumnDefinitions(schemaName, tableName);
    if (columns.length === 0) {
      spinner.fail(chalk.red('No columns found for the specified table.'));
      return;
    }
    spinner.succeed(chalk.green('Done!'));

    const pkColumns = await checkbox({
      message: 'Select the columns that should be used as the primary key',
      choices: columns
        .filter((c) => canBePrimaryKey(c.type, c.maxLength))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({
          name: c.name,
          value: c.name,
        })),
      validate: (value) => {
        if (value.length === 0) return 'At least one column must be selected';
        return true;
      },
    });

    columns.forEach((c) => {
      if (pkColumns.includes(c.name)) {
        c.primary = true;
      }
    });

    const primaryKey = columns.find((c) => c.primary)?.name;
    if (!primaryKey) {
      spinner.fail(chalk.red('No primary key found for the specified table.'));
      return;
    }

    let routeName = kebabCase(tableName);

    let defaultDSName = startCase(camelCase(routeName)).replace(/\s+/g, '');
    if (
      defaultDSName.charAt(2) === defaultDSName.charAt(2).toUpperCase() ||
      defaultDSName.charAt(3) === defaultDSName.charAt(3).toUpperCase()
    ) {
      defaultDSName = defaultDSName.slice(0, 3).toUpperCase() + defaultDSName.slice(3);
    }
    const dsName = await input({
      message: 'What is the name of the data source you want to add?',
      default: defaultDSName,
      validate: (value) => {
        if (!value) return 'Data source name is required';
        return true;
      },
    });

    const createPage = await tgl.default({ message: 'Create a page for this data source?', default: true });
    let editable = true;
    let template = 'pageLayout';
    let subModuleCode = '';
    if (createPage) {
      subModuleCode = await input({
        message: 'Provide a sub module code (e.g. config, maintenance, etc.) (leave blank for none)',
        default: '',
      });

      routeName = await input({
        message: 'Provide a route name (e.g. accounts, users, etc.)',
        validate: (value) => {
          if (!value || value.trim() === '') return 'Route name is required';
          return true;
        },
        default: kebabCase(tableName),
      });

      editable = await tgl.default({ message: 'Is this data source editable?', default: true });
      template = await select({
        message: 'Choose a template',
        choices: [
          {
            name: 'Simple',
            value: 'simple',
            description: 'Simple template',
          },
          {
            name: 'Page Layout',
            value: 'pageLayout',
            description: 'Page Layout template',
          },
          {
            name: 'Only Table with Search',
            value: 'tableWithSearch',
            description: 'Only Table with Search template',
          },
        ],
        default: 'pageLayout',
      });
    }

    let path = '';
    if (moduleCode) {
      path += `/${moduleCode}`;
    }
    if (subModuleCode) {
      path += `/${subModuleCode}`;
    }
    path += `/${routeName}`;

    const fullPath = `src/app/(secure)${path}`;
    mkDirs(fullPath);

    await addNewDataSource({
      tableName,
      dsName,
      editable,
      template,
      columns,
      fullPath,
      createPage,
      moduleCode,
      schemaName,
    });
    spinner.succeed(chalk.green('Done!'));
    console.info(chalk.green('You can now start the development server with:'));
    console.info(chalk.green('pnpm dev'));
    if (createPage && template !== 'tableWithSearch') {
      console.info(chalk.green('and navigate to:'));
      console.info(chalk.green(`http://localhost:3000${path}`));
    }
  });
process.on('uncaughtException', (error) => {
  if (error instanceof Error && error.name === 'ExitPromptError') {
    // do nothing ctrl-c
  } else {
    console.error(chalk.red(error.message));
  }
});

program.parse(process.argv);
