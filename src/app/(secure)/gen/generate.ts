/* Copyright (c) 2024-present Wayvo Corp. */

'use server';

import type { GenerateCode, State } from './types';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import fs from 'fs-extra';
import { existsSync, mkdirSync } from 'node:fs';
import { exec } from 'node:child_process';
import generateDS from './templates/data-source/ds';
import generateType from './templates/data-source/type';
import generateUseStore from './templates/common/use-store';
import generateSmartSearchColumns from './templates/common/smart-search-columns';
import generateTableColumns from './templates/common/table-columns';
import generateEditForm from './templates/common/edit-form';
import generatePageLayoutPageContent from './templates/page-layout/page-content';
import generateSimplePageContent from './templates/simple/page-content';
import generatePage from './templates/common/page';
import generateFilterBar from './templates/table-with-search/filter-bar';
import generateTableWithSearch from './templates/table-with-search/table-with-search';
import generateTableWithSearchTable from './templates/table-with-search/table';
import generateData from './templates/drill-down/data';
import generateChart from './templates/drill-down/chart';
import generateLeftSection from './templates/drill-down/left-section';
import generateDrillDownPageContent from './templates/drill-down/page-content';
import generateDrillDownTableWithSearch from './templates/drill-down/table-with-search';

const appDirectory = fs.realpathSync(process.cwd());
const resolveApp = (...relativePath: string[]) => path.resolve(appDirectory, ...relativePath);

function mkDirs(filePath: string) {
  const dirPath = path.dirname(filePath);
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

async function formatFile(filePath: string) {
  const biome = resolveApp('node_modules/.bin/biome');
  const command = `${biome} format --config-path "${resolveApp('biome.jsonc')}" --write "${filePath}"`;
  exec(command, (err, _stdout, stderr) => {
    if (err) {
      console.error('Error running Biome:', stderr);
      return;
    }
  });
}

async function updateDataSourceIndex(dsName: string, moduleCode: string) {
  const indexPath = resolveApp('src/lib/server/ds/defs', moduleCode ? `${moduleCode}/` : '', 'index.ts');
  const importStatement = `import { ${dsName}DS } from './${dsName}DS';`;
  const isWindows = process.platform === 'win32';
  const newline = isWindows ? '\r\n' : '\n';
  const exportStatement = `  ${dsName}: ${dsName}DS,${newline}`;

  let indexContent = readFileSync(indexPath, 'utf8');
  if (!indexContent.includes(importStatement)) {
    indexContent = indexContent.replace('import ', `${importStatement}${newline}import `);
  }
  if (!indexContent.includes(exportStatement)) {
    const prefix = moduleCode ? moduleCode.toUpperCase() : '';
    const pattern = new RegExp(`export const ${prefix}DataSources: any = {\\r?\\n`);
    indexContent = indexContent.replace(
      pattern,
      `export const ${prefix}DataSources: any = {${newline}${exportStatement}`,
    );
  }

  writeFileSync(indexPath, indexContent);
  await formatFile(indexPath);
  console.info(`Updated data source index file: ${indexPath}`);
}

async function genCode(state: State, generateCodeFn: GenerateCode, filePath: string) {
  const rendered = generateCodeFn(state);
  mkDirs(filePath);
  writeFileSync(filePath, rendered);
  await formatFile(filePath);
  console.info(`Created file: ${filePath}`);
}

async function updateActionsIndex({ dsName, moduleCode, subModuleCode, pageRouteName }: State) {
  const indexPath = resolveApp('src/lib/server/actions/index.ts');
  const importStatement = `import { get${dsName}ChartData } from '@/app/(secure)/${moduleCode}/${subModuleCode ? `${subModuleCode}/` : ''}${pageRouteName}/data';`;
  const isWindows = process.platform === 'win32';
  const newline = isWindows ? '\r\n' : '\n';
  const exportStatement = `  get${dsName}ChartData: get${dsName}ChartData,${newline}`;

  let indexContent = readFileSync(indexPath, 'utf8');
  if (!indexContent.includes(importStatement)) {
    indexContent = indexContent.replace('import ', `${importStatement}${newline}import `);
  }
  if (!indexContent.includes(exportStatement)) {
    const pattern = /const ACTIONS = {\r?\n/;
    indexContent = indexContent.replace(pattern, `const ACTIONS = {${newline}${exportStatement}`);
  }

  writeFileSync(indexPath, indexContent);
  await formatFile(indexPath);
  console.info(`Updated actions index file: ${indexPath}`);
}

export default async function generate(state: State) {
  const { dsName, moduleCode, template, pageRouteName, subModuleCode, createPage } = state;

  const fileName = `${dsName}DS.ts`;
  let filePath = resolveApp('src/lib/server/ds/defs', moduleCode ? `${moduleCode}/${fileName}` : fileName);
  genCode(state, generateDS, filePath);

  filePath = resolveApp('src/lib/common/ds/types', moduleCode ? `${moduleCode}/${dsName}.ts` : `${dsName}.ts`);
  genCode(state, generateType, filePath);

  updateDataSourceIndex(dsName, moduleCode);
  if (createPage) {
    let path = '';
    if (moduleCode) {
      path += `/${moduleCode}`;
    }
    if (subModuleCode) {
      path += `/${subModuleCode}`;
    }
    path += `/${pageRouteName}`;
    const fullPath = `src/app/(secure)${path}`;

    const fileName = 'use-store.ts';
    filePath = resolveApp(fullPath, 'hooks', fileName);
    genCode(state, generateUseStore, filePath);

    filePath = resolveApp(fullPath, 'hooks', 'smart-search-columns.ts');
    genCode(state, generateSmartSearchColumns, filePath);

    filePath = resolveApp(fullPath, 'hooks', 'table-columns.tsx');
    genCode(state, generateTableColumns, filePath);

    filePath = resolveApp(fullPath, 'components', 'edit-form.tsx');
    genCode(state, generateEditForm, filePath);

    switch (template) {
      case 'page-layout':
        filePath = resolveApp(fullPath, 'page-content.tsx');
        genCode(state, generatePageLayoutPageContent, filePath);
        filePath = resolveApp(fullPath, 'page.tsx');
        genCode(state, generatePage, filePath);
        break;
      case 'simple':
        filePath = resolveApp(fullPath, 'page-content.tsx');
        genCode(state, generateSimplePageContent, filePath);
        filePath = resolveApp(fullPath, 'page.tsx');
        genCode(state, generatePage, filePath);
        break;
      case 'table-with-search':
        filePath = resolveApp(fullPath, 'components', 'filter-bar.tsx');
        genCode(state, generateFilterBar, filePath);

        filePath = resolveApp(fullPath, 'components', 'table.tsx');
        genCode(state, generateTableWithSearchTable, filePath);

        filePath = resolveApp(fullPath, 'components', 'table-with-search.tsx');
        genCode(state, generateTableWithSearch, filePath);
        break;
      case 'drill-down':
        filePath = resolveApp(fullPath, 'components', 'filter-bar.tsx');
        genCode(state, generateFilterBar, filePath);

        filePath = resolveApp(fullPath, 'components', 'table.tsx');
        genCode(state, generateTableWithSearchTable, filePath);

        filePath = resolveApp(fullPath, 'components', 'table-with-search.tsx');
        genCode(state, generateDrillDownTableWithSearch, filePath);

        filePath = resolveApp(fullPath, 'data.ts');
        genCode(state, generateData, filePath);

        updateActionsIndex(state);

        filePath = resolveApp(fullPath, 'components', 'chart.tsx');
        genCode(state, generateChart, filePath);

        filePath = resolveApp(fullPath, 'components', 'left-section.tsx');
        genCode(state, generateLeftSection, filePath);

        filePath = resolveApp(fullPath, 'page-content.tsx');
        genCode(state, generateDrillDownPageContent, filePath);
        filePath = resolveApp(fullPath, 'page.tsx');
        genCode(state, generatePage, filePath);
        break;
      default:
        throw new Error(`Unsupported template: ${template}`);
    }
  }
}
