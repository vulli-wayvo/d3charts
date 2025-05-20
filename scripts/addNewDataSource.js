/* Copyright (c) 2024-present Wayvo Corp. */

import dotenv from 'dotenv';
import fs from 'fs-extra';
import { camelCase, kebabCase, startCase } from 'lodash-es';
import { exec } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { glob } from 'glob';

const appDirectory = fs.realpathSync(process.cwd());
const resolveApp = (...relativePath) => path.resolve(appDirectory, ...relativePath);

async function formatFile(filePath) {
  const biome = resolveApp('node_modules/.bin/biome');
  const command = `${biome} format --config-path "${resolveApp('biome.jsonc')}" --write "${filePath}"`;
  exec(command, (err, _stdout, stderr) => {
    if (err) {
      console.error('Error running Biome:', stderr);
      return;
    }
  });
}

export function mkDirs(filePath) {
  // create the directory if it doesn't exist
  const dirPath = path.dirname(filePath);
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

// Function to map PostgreSQL data types to JavaScript data types
function getDataType(pgType, maxLength, allowDecimals, excludeTime) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'bigint':
      return 'number';
    case 'numeric':
    case 'double precision':
    case 'real':
      return allowDecimals ? 'number' : 'number';
    case 'boolean':
      return 'boolean';
    case 'timestamp with time zone':
    case 'timestamp without time zone':
      return excludeTime ? 'ISODateString' : 'ISODateTimeString';
    case 'date':
      return 'ISODateString';
    case 'time without time zone':
      return 'ISOTimeString';
    case 'character varying':
    case 'text':
    case 'character':
    case 'uuid':
      return maxLength === 1 ? 'YN' : 'string';
    default:
      return 'unknown';
  }
}

export function canBePrimaryKey(pgType, maxLength) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'numeric':
    case 'bigint':
    case 'uuid':
      return true;
    case 'character varying':
    case 'character':
      return maxLength > 3 && maxLength <= 256;
    default:
      return false;
  }
}

// Function to map PostgreSQL data types to attribute types
function getAttributeType(pgType, maxLength) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'bigint':
    case 'numeric':
    case 'double precision':
    case 'real':
      return 'Number';
    case 'boolean':
      return 'Boolean';
    case 'timestamp with time zone':
    case 'timestamp without time zone':
    case 'date':
      return 'Date';
    case 'time without time zone':
      return 'Time';
    case 'jsonb':
    case 'ARRAY':
    case 'interval':
      return 'JSON';
    case 'character varying':
    case 'character':
      return maxLength === 1 ? 'YN' : 'Text';
    case 'text':
    case 'uuid':
      return 'Text';
    default:
      return null;
  }
}

// Function to check if a type allows decimals
function allowsDecimals(pgType) {
  return ['numeric', 'double precision', 'real'].includes(pgType);
}

// Function to check if a type includes time
function includesTime(pgType) {
  return ['timestamp with time zone', 'timestamp without time zone'].includes(pgType);
}

/**
 * Returns a new pg.Client connected to the database specified by the DATABASE_URL environment variable.
 * @returns {Promise<Client>} A promise that resolves to a connected pg.Client.
 */
export async function getPgClient() {
  dotenv.config();
  dotenv.config({ path: resolveApp('.env.local') });
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  const { PG_SSL_CA, PG_SSL_CERT, PG_SSL_KEY } = process.env;

  let ssl;
  if (PG_SSL_CA && PG_SSL_CERT && PG_SSL_KEY) {
    ssl = {
      rejectUnauthorized: false,
      ca: fs.readFileSync(PG_SSL_CA).toString(),
      cert: fs.readFileSync(PG_SSL_CERT).toString(),
      key: fs.readFileSync(PG_SSL_KEY).toString(),
    };
  }

  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl,
  });

  try {
    await client.connect();
    // console.info('Connected to the database successfully.');
    return client;
  } catch (error) {
    console.error('Failed to connect to the database:', error);
    throw error;
  }
}

// Function to fetch column definitions from a specified table in the database
export async function getColumnDefinitions(schemaName, tableName) {
  const client = await getPgClient();
  try {
    let query = `
      SELECT 
        column_name,
        data_type,
        character_maximum_length,
        is_nullable,
        numeric_precision,
        numeric_scale
      FROM information_schema.columns
      WHERE table_name = $1
    `;
    const params = [tableName];
    if (schemaName !== 'default') {
      query += ' AND table_schema = $2';
      params.push(schemaName);
    } else {
      query += ' AND table_schema = current_schema()';
    }
    const res = await client.query(query, params);
    return res.rows
      .map((row) => ({
        name: row.column_name,
        type: row.data_type,
        maxLength: row.character_maximum_length,
        nullable: row.is_nullable === 'YES',
        allowDecimals: allowsDecimals(row.data_type) && (row.numeric_scale > 0 || row.data_type !== 'numeric'),
        excludeTime: !includesTime(row.data_type),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error('Error fetching column definitions:', err);
    return [];
  } finally {
    client.end();
  }
}

function getAttributes(columns, index) {
  const attributes = columns
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      const primary = column.primary ? `\n      primary: true,` : '';
      const optional = !column.nullable ? `\n      optional: false,` : '';
      const allowDecimals = column.allowDecimals ? `\n      allowDecimals: true,` : '';
      const excludeTime = column.excludeTime ? `\n      excludeTime: true,` : '';
      const maxLength = column.maxLength ? `\n      maxLength: ${column.maxLength},` : '';
      return `
    {
      ...DefaultAttribute,
      code: '${camelCase(column.name)}${index ?? ''}',
      name: '${startCase(camelCase(column.name))}${index ?? ''}',
      type: ${type ? `'${type}'` : `'Text' /* NOT IMPLEMENTED!: ${column.type} ${JSON.stringify(column)} */`},
      column: '${column.name}',${maxLength}${primary}${optional}${allowDecimals}${excludeTime}
    }`;
    })
    .join(',');

  return attributes;
}

// Function to create a new data source file based on table columns
async function createDataSourceFile(tableName, columns, dsName, index, moduleCode, schemaName) {
  const fileName = `${dsName}DS.ts`;
  const filePath = resolveApp('src/lib/server/ds/defs', moduleCode ? `${moduleCode}/${fileName}` : fileName);

  const attributes = getAttributes(columns, index);
  const content = `/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';

export const ${dsName}DS: DataSource<${dsName}> = {
  ...DefaultDataSource,
  id: '${dsName}',
  tableName: '${tableName}',${schemaName && schemaName !== 'default' ? `\n  schema: '${schemaName}',` : ''}
  attributes: [${attributes}],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
};
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created data source file: ${filePath}`);
}

// Function to update the data source index file with new data source information
async function updateDataSourceIndex(dsName, moduleCode) {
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

function getInterfaceFields(columns, index) {
  let hasYNField = false;
  let hasDateTime = false;
  let hasDate = false;
  let hasTime = false;
  const fields = columns
    .map((column) => {
      const type = getDataType(column.type, column.maxLength, column.allowDecimals, column.excludeTime);
      if (type === 'YN') {
        hasYNField = true;
      }
      if (type === 'ISODateTimeString') {
        hasDateTime = true;
      }
      if (type === 'ISODateString') {
        hasDate = true;
      }
      if (type === 'ISOTimeString') {
        hasTime = true;
      }
      if (type === 'unknown') {
        return `  ${camelCase(column.name)}${index ?? ''}${
          column.nullable ? '?' : ''
        }: ${type}${column.nullable ? ' | null' : ''}; // ${column.type}`;
      }
      return `  ${camelCase(column.name)}${index ?? ''}${
        column.nullable ? '?' : ''
      }: ${type}${column.nullable ? ' | null' : ''};`;
    })
    .join('\n');

  return { fields, hasYNField, hasDateTime, hasDate, hasTime };
}

// Function to create a TypeScript interface for the table based on its columns
async function createDataSourceInterface(columns, dsName, index, moduleCode) {
  const fileName = `${dsName}.ts`;
  const filePath = resolveApp('src/lib/common/ds/types', moduleCode ? `${moduleCode}/${fileName}` : fileName);
  const { fields, hasYNField, hasDateTime, hasDate, hasTime } = getInterfaceFields(columns, index);

  const content = `/* Copyright (c) 2024-present Wayvo Corp. */

import type { ${[hasDateTime && 'ISODateTimeString', hasDate && 'ISODateString', hasTime && 'ISOTimeString']
    .filter(Boolean)
    .join(', ')} } from '@/lib/core/common/ds/types/DataSource';
${hasYNField ? 'import type { YN } from "@/lib/core/common/ds/types/YN";' : ''}

export interface ${dsName} {
${fields}
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created table interface file: ${filePath}`);
}

async function replaceInterface(moduleCode, dsName, columns) {
  const absPath = resolveApp('src/lib/common/ds/types', `${moduleCode}/${dsName}.ts`);
  const content = fs.readFileSync(absPath, 'utf-8');

  const startKeyword = `export interface ${dsName}`;
  const startIndex = content.indexOf(startKeyword);
  if (startIndex === -1) {
    throw new Error(`${dsName} interface not found in ${absPath}`);
  }

  // Find the opening brace of the interface
  const braceOpenIndex = content.indexOf('{', startIndex);
  if (braceOpenIndex === -1) {
    throw new Error(`Opening brace for ${startKeyword} interface not found`);
  }

  // Walk forward to find the matching closing brace, accounting for nested braces
  let depth = 1;
  let i = braceOpenIndex + 1;
  while (i < content.length && depth > 0) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') depth--;
    i++;
  }
  if (depth !== 0) {
    throw new Error(`Matching closing brace for ${startKeyword} interface not found`);
  }

  // Build the new file content
  const before = content.slice(0, startIndex);
  const after = content.slice(i);

  const { fields } = getInterfaceFields(columns);

  const updated = `${before}export interface ${dsName} {
${fields}
}${after}`;

  fs.writeFileSync(absPath, updated, 'utf-8');
  await formatFile(absPath);
}

async function replaceAttributes(moduleCode, dsName, columns) {
  const absPath = resolveApp('src/lib/server/ds/defs', `${moduleCode}/${dsName}DS.ts`);
  const content = fs.readFileSync(absPath, 'utf-8');

  // Locate the attributes array and its surrounding comma
  const regex = /(attributes\s*:\s*)\[[\s\S]*?\](\s*,)/m;
  if (!regex.test(content)) {
    throw new Error('Could not locate attributes array in file.');
  }

  const attributes = getAttributes(columns);
  const replacement = `$1[\n${attributes}\n]$2`;
  const updated = content.replace(regex, replacement);

  fs.writeFileSync(absPath, updated, 'utf8');
  await formatFile(absPath);
}

function getDefaultOperatorForType(type) {
  if (['Select'].includes(type)) {
    return 'is';
  }
  switch (type) {
    case 'Date':
      return 'on';
    case 'Number':
      return 'eq';
    case 'Boolean':
      return 'istrue';
    case 'YN':
      return 'is';
    case 'TF':
      return 'is';
    default:
      return 'is';
  }
}

async function createUseSmartSearchColumns({ fullPath, columns, dsName, index, moduleCode }) {
  const fileName = `smart-search-columns.ts`;
  const filePath = resolveApp(fullPath, 'hooks', fileName);

  const fields = columns
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      if (!type || type === 'JSON') {
        return `      /* Ignored column ${column.name} of type ${column.type}! */\n`;
      }
      const defaultOperator = getDefaultOperatorForType(type);
      return `      {
        key: '${camelCase(column.name)}${index ?? ''}',
        label: '${startCase(camelCase(column.name))}${index ?? ''}',
        type: '${type}',
        defaultOperator: '${defaultOperator}',
      },\n`;
    })
    .join('');

  const content = `'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<${dsName}>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<${dsName}>[] = [
      ${fields.trim()}
    ];    
    return columns;
  }, [roles]);
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created smart search hook file: ${filePath}`);
}

async function createUseTableColumns({ fullPath, columns, dsName, index, moduleCode }) {
  const fileName = `table-columns.tsx`;
  const filePath = resolveApp(fullPath, 'hooks', fileName);

  const fields = columns
    .filter(
      (column) =>
        ![
          'created_by',
          'last_updated_by',
          'creation_date',
          'last_update_date',
          'created_at',
          'updated_at',
          'updated_by',
        ].includes(column.name) &&
        column.name.indexOf('password') === -1 &&
        column.name.indexOf('secret') === -1,
    )
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      const key = camelCase(column.name);
      const label = startCase(camelCase(column.name));
      if (!type || type === 'JSON') {
        return `      /* Ignored column ${column.name} of type ${column.type}! */\n`;
      }
      return `      {
        accessorKey: '${key}${index ?? ''}',
        meta: {
          label: '${label}${index ?? ''}',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="${type}" store={store} accessorKey="${key}${
            index ?? ''
          }" title="${label}${index ?? ''}" />;
        },
        cell: (props) => <TableCell type="${type}" attributeCode="${key}${index ?? ''}" {...props} />,
      },\n`;
    })
    .join('');

  const content = `'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function use${dsName}TableColumns(
  store: Store<${dsName}>,
): AccessorKeyColumnDef<${dsName}>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<${dsName}>[] = [
      ${fields.trim()}
    ];
    return columns;
  }, [roles, store]);
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created smart search columns hook file: ${filePath}`);
}

async function _createUsePivotColumns({ fullPath, columns, dsName, index, moduleCode, template }) {
  if (template === 'tableWithSearch') {
    return;
  }
  const fileName = `pivot-columns.ts`;
  const filePath = resolveApp(fullPath, 'hooks', fileName);

  const fields = columns
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      if (!type || type === 'JSON') {
        return `      /* Ignored column ${column.name} of type ${column.type}! */\n`;
      }
      return `      {
        key: '${camelCase(column.name)}${index ?? ''}',
        label: '${startCase(camelCase(column.name))}${index ?? ''}',
        dataType: '${type}',${type === 'Number' ? '\n        canBeRow: false,\n        canBeColumn: false,' : ''}
      },\n`;
    })
    .join('');

  const content = `'use client';

import type { PivotColumn } from '@/components/core/pivot/PivotTypes';
import { useClientSession } from '@/components/core/session-provider';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';
import { useMemo } from 'react';

export default function use${dsName}PivotColumns(): PivotColumn<keyof ${dsName}>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize pivot columns based on roles etc.
    const columns: PivotColumn<keyof ${dsName}>[] = [
      ${fields.trim()}
    ];    
    return columns;
  }, [roles]);
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created pivot columns hook file: ${filePath}`);
}

async function createUseStore({ fullPath, dsName, moduleCode }) {
  const fileName = 'use-store.ts';
  const filePath = resolveApp(fullPath, 'hooks', fileName);

  const alias = kebabCase(dsName);

  const content = `'use client';

import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode}/${dsName}';
import { useStore } from '@/lib/core/client/store';

export function use${dsName}Store() {
  return useStore<${dsName}>({
    datasourceId: '${dsName}',
    page: '${alias}-page',
    alias: '${alias}-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content.trim());
  console.info(`Created page file: ${filePath}`);
}

async function createFilterBar({ fullPath, dsName, template, moduleCode, editable }) {
  if (template !== 'tableWithSearch') {
    return;
  }
  const fileName = 'filter-bar.tsx';
  const filePath = resolveApp(fullPath, 'components', fileName);
  const dsTitle = startCase(camelCase(dsName));

  const content = `'use client';

import Suspended from '@/components/core/common/Suspended';
import Filters from '@/components/core/page/filters';
import { Button } from '@/components/ui/button';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode}/${dsName}';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { PlusIcon } from 'lucide-react';
import { Suspense } from 'react';
import use${dsName}SmartSearchColumns from '../hooks/smart-search-columns';

export function ${dsName}FilterBar({
  store,
  table,
  pageId,
  itemId,
  addNewClick,
}: {
  store: Store<${dsName}>;
  table: Table<${dsName}>;
  pageId: string;
  itemId: string;
  addNewClick: () => void;
}) {
  const smartSearchColumns = use${dsName}SmartSearchColumns();

  return (
    <Suspense fallback={<Suspended name="Filters" />}>
      <div className="flex shrink-0 items-center gap-2">
        <Filters
          border="full"
          columns={smartSearchColumns}
          itemId={itemId}
          pageId={pageId}
          roundedCorners
          store={store}
          table={table}
        />
        ${
          editable
            ? `<div className="flex shrink-0 items-center gap-2">
          <Button variant="default" onClick={addNewClick}>
            <PlusIcon className="h-4 w-4" />
            Add New ${dsTitle}
            </Button>
          </div>`
            : ''
        }
      </div>
    </Suspense>
  );
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content.trim());
  console.info(`Created page file: ${filePath}`);
}

async function createStandaloneTable({ fullPath, dsName, template, moduleCode }) {
  if (template !== 'tableWithSearch') {
    return;
  }
  const fileName = 'table.tsx';
  const filePath = resolveApp(fullPath, 'components', fileName);
  const content = `'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode}/${dsName}';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function ${dsName}Table({
  store,
  table,
  onRowClick,
}: {
  store: Store<${dsName}>;
  table: Table<${dsName}>;
  onRowClick?: (row: Row<${dsName}>) => void;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative flex-1">
        <DataTable table={table} store={store} onRowClick={onRowClick} />
      </div>
      <PaginationSection table={table} store={store} />
    </div>
  );
}
`;

  writeFileSync(filePath, content.trim());
  console.info(`Created page file: ${filePath}`);
}

async function createTableWithSearch({ fullPath, dsName, template, moduleCode, editable }) {
  if (template !== 'tableWithSearch') {
    return;
  }
  const alias = kebabCase(dsName);
  const dsTitle = startCase(camelCase(dsName));
  const fileName = 'table-with-search.tsx';
  const filePath = resolveApp(fullPath, fileName);
  const content = `'use client';

${editable ? `import { EditPopup } from '@/components/core/page/edit-popup';` : ''}
import useTable from '@/components/core/page/useTable';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode}/${dsName}';
import { useState } from 'react';
${editable ? `import ${dsName}EditForm from './components/edit-form';` : ''}
import { ${dsName}FilterBar } from './components/filter-bar';
import { ${dsName}Table } from './components/table';
import use${dsName}TableColumns from './hooks/table-columns';
import { use${dsName}Store } from './hooks/use-store';
import { Card } from '@/components/ui/card';

export default function ${dsName}TableWithSearch() {
  const store = use${dsName}Store();
  const tableColumns = use${dsName}TableColumns(store);
  const table = useTable<${dsName}>({
    store,
    tableColumns,
  });
  const [openEditPopup, setOpenEditPopup] = useState(false);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <${dsName}FilterBar
        store={store}
        table={table}
        pageId="${alias}-page"
        itemId="${alias}"
        ${
          editable
            ? `addNewClick={async () => {
          await store.createNew({
            partialRecord: {
              // TODO: add default values here if needed
            },
          });
          setOpenEditPopup(true);
        }}`
            : ''
        }
      />
      <Card className="flex-1 overflow-hidden p-0">
        <${dsName}Table
          store={store}
          table={table}
          ${
            editable
              ? `onRowClick={() => {
          setOpenEditPopup(true);
        }}`
              : ''
          }
        />
      </Card>
      ${
        editable
          ? `{openEditPopup && (
        <EditPopup title="Add New ${dsTitle}" store={store} onClose={() => setOpenEditPopup(false)}>
          <${dsName}EditForm store={store} />
        </EditPopup>
      )}`
          : ''
      }
    </div>
  );
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content.trim());
  console.info(`Created page file: ${filePath}`);
}

async function createPageContent({ fullPath, dsName, template, editable }) {
  if (template === 'tableWithSearch') {
    return;
  }
  const fileName = 'page-content.tsx';
  const filePath = resolveApp(fullPath, fileName);
  const dsTitle = startCase(camelCase(dsName));
  const alias = kebabCase(dsName);

  const content =
    template === 'simple'
      ? `'use client';

import { Button } from '@/components/ui/button';
import PageShell from '@/components/core/page/page-shell';
import SimplePageTemplate from '@/components/core/page/simple-page-template';
import use${dsName}SmartSearchColumns from './hooks/smart-search-columns';
import use${dsName}TableColumns from './hooks/table-columns';
import { use${dsName}Store } from './hooks/use-store';

export default function ${dsName}PageContent() {
  const store = use${dsName}Store();
  const smartSearchColumns = use${dsName}SmartSearchColumns();
  const tableColumns = use${dsName}TableColumns(store);

  return (
    <PageShell title="${dsTitle}" headerEndContent={<Button variant="default">Change Me!</Button>}>
      <SimplePageTemplate
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="${alias}-page"
        itemId="${alias}"
        headerEndContent={
          <Button className="h-[46px]" variant="secondary">
            Change Me!
          </Button>
        }
      />
    </PageShell>
  );
}
`
      : `'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';${editable ? `\nimport EditForm from './components/edit-form';` : ''}
import use${dsName}SmartSearchColumns from './hooks/smart-search-columns';
import use${dsName}TableColumns from './hooks/table-columns';
import { use${dsName}Store } from './hooks/use-store';

export default function ${dsName}PageContent() {
  const store = use${dsName}Store();
  const smartSearchColumns = use${dsName}SmartSearchColumns();
  const tableColumns = use${dsName}TableColumns(store);

  return (
    <PageShell title="${dsTitle}" noPadding>
      <PageLayoutTemplate
        title="${dsTitle}"
        subTitle="Manage ${dsTitle}"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="${alias}-page"
        itemId="${alias}"${
          editable
            ? `\n        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}`
            : ''
        }

        addNewButtonText="Add New ${dsTitle}"
      />
    </PageShell>
  );
}
`;
  mkDirs(filePath);
  writeFileSync(filePath, content.trim());
  console.info(`Created page file: ${filePath}`);
}

async function createPageFile({ fullPath, dsName, template }) {
  if (template === 'tableWithSearch') {
    return;
  }
  const fileName = 'page.tsx';
  const filePath = resolveApp(fullPath, fileName);
  const content = `'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const ${dsName}PageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function ${dsName}Page() {
  return (
    <Suspense fallback={<Suspended name="${dsName}Page" />}>
      <${dsName}PageContent />
    </Suspense>
  );
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created page file: ${filePath}`);
}

async function createEditForm({ fullPath, columns, dsName, index, moduleCode }) {
  const fileName = 'edit-form.tsx';
  const filePath = resolveApp(fullPath, 'components', fileName);
  let hasYN = false;
  let hasTF = false;
  let hasBoolean = false;
  let hasDate = false;
  let hasTime = false;
  let hasNumber = false;
  let hasText = false;

  const fields = columns
    .filter(
      (column) =>
        ![
          'created_by',
          'last_updated_by',
          'creation_date',
          'last_update_date',
          'created_at',
          'updated_at',
          'updated_by',
        ].includes(column.name) &&
        column.name.indexOf('password') === -1 &&
        column.name.indexOf('secret') === -1,
    )
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      const key = `${camelCase(column.name)}${index ?? ''}`;
      const label = `${startCase(camelCase(column.name))}${index ?? ''}`;
      if (!type || type === 'JSON') {
        return `      {/* Ignored column ${column.name} of type ${column.type}! */}\n`;
      }
      switch (type) {
        case 'Date':
          hasDate = true;
          return `      <DateInput value={row.${key} ?? ''} onChange={(value) => store.setValue('${key}', value)} label="${label}" />`;
        case 'Time':
          hasTime = true;
          return `      <TimeInput value={row.${key} ?? ''} onChange={(value) => store.setValue('${key}', value)} label="${label}" />`;
        case 'Number':
          hasNumber = true;
          return `      <NumberInput
        value={row.${key} ?? undefined}
        onChange={(value) => store.setValue('${key}', value)}
        label="${label}"
      />`;
        case 'YN':
          hasYN = true;
          return `      <YNInput value={row.${key} ?? 'N'} onChange={(value) => store.setValue('${key}', value)} label="${label}" />`;
        case 'TF':
          hasTF = true;
          return `      <TFInput value={row.${key} ?? 'F'} onChange={(value) => store.setValue('${key}', value)} label="${label}" />`;
        case 'Boolean':
          hasBoolean = true;
          return `      <BooleanInput value={row.${key} ?? false} onChange={(value) => store.setValue('${key}', value)} label="${label}" />`;
        default:
          hasText = true;
          return `      <TextInput
        value={row.${key} ?? ''}
        onChange={(value) => store.setValue('${key}', value)}
        label="${label}"
      />`;
      }
    })
    .join('\n');

  const content = `import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { ${hasBoolean ? 'BooleanInput, ' : ''} ${
    hasDate ? 'DateInput, ' : ''
  } ${hasTime ? 'TimeInput, ' : ''} ${hasNumber ? 'NumberInput, ' : ''} ${hasYN ? 'YNInput, ' : ''} ${
    hasTF ? 'TFInput, ' : ''
  } ${hasText ? 'TextInput, ' : ''} } from '@/components/core/page/fields';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';
import type { Store } from '@/lib/core/common/types/Store';

export default function ${dsName}EditForm({ store }: { store: Store<${dsName}> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      ${fields.trim()}
    </div>
  );
}
`;

  mkDirs(filePath);
  writeFileSync(filePath, content);
  await formatFile(filePath);
  console.info(`Created edit form file: ${filePath}`);
}

// Main function to add a new data source, which orchestrates the creation of files and updates
export async function addNewDataSource({
  index,
  fullPath,
  tableName,
  dsName,
  editable,
  template,
  columns,
  moduleCode,
  createPage,
  schemaName,
}) {
  createDataSourceFile(tableName, columns, dsName, index, moduleCode, schemaName);
  updateDataSourceIndex(dsName, moduleCode);
  createDataSourceInterface(columns, dsName, index, moduleCode);
  if (createPage) {
    createUseStore({ fullPath, dsName, moduleCode });
    createUseSmartSearchColumns({
      fullPath,
      columns,
      dsName,
      index,
      moduleCode,
    });
    // createUsePivotColumns({ fullPath, columns, dsName, index, moduleCode, template });
    createUseTableColumns({ fullPath, columns, dsName, index, moduleCode });
    editable && createEditForm({ fullPath, columns, dsName, index, moduleCode });
    createPageContent({ fullPath, dsName, template, editable });
    createPageFile({ fullPath, dsName, template });
    createFilterBar({ fullPath, dsName, template, moduleCode, editable });
    createStandaloneTable({ fullPath, dsName, template, moduleCode });
    createTableWithSearch({ fullPath, dsName, template, moduleCode, editable });
  }
}

async function fileSearch(pattern) {
  const files = await glob(`**/${pattern}`, { cwd: resolveApp('src/lib/server/ds/defs') });
  return files.map((file) => resolveApp('src/lib/server/ds/defs', file));
}

// Function to find existing data source files
async function findDataSourceFiles(dsName) {
  // First, find the data source definition to get table name and module
  const dsFiles = await fileSearch(`${dsName}DS.ts`);
  if (!dsFiles || dsFiles.length === 0) {
    throw new Error(`Could not find data source file for ${dsName}`);
  }

  const dsFile = dsFiles[0];
  const dsContent = readFileSync(dsFile, 'utf8');

  // Extract table name and schema from the content
  const tableNameMatch = dsContent.match(/tableName: ['"]([^'"]+)['"]/);
  const schemaMatch = dsContent.match(/schema: ['"]([^'"]+)['"]/);

  if (!tableNameMatch) {
    throw new Error('Could not find table name in data source file');
  }

  const tableName = tableNameMatch[1];
  const schema = schemaMatch ? schemaMatch[1] : 'default';
  // get the parent directory name of the file
  const moduleCode = dsFile.split('/').slice(-2, -1)[0];

  return {
    dsFile,
    tableName,
    schema,
    moduleCode,
  };
}

// Function to sync an existing data source with the database
export async function syncDataSource(dsName) {
  // Find the existing data source files
  const { tableName, schema, moduleCode } = await findDataSourceFiles(dsName);
  // Get the current column definitions from the database
  const columns = await getColumnDefinitions(schema, tableName);
  if (columns.length === 0) {
    throw new Error(`No columns found for table ${tableName}`);
  }
  await replaceInterface(moduleCode, dsName, columns);
  await replaceAttributes(moduleCode, dsName, columns);
}
