'use server';

import { withDBSessionAction } from '@/lib/core/server/withDB';
import type { Column, Table } from './types';

// Function to check if a type allows decimals
function allowsDecimals(pgType: string) {
  return ['numeric', 'double precision', 'real'].includes(pgType);
}

// Function to check if a type includes time
function includesTime(pgType: string) {
  return ['timestamp with time zone', 'timestamp without time zone'].includes(pgType);
}

export const genColumns = withDBSessionAction(
  async (client, _session, tableName: string, schemaName: string): Promise<Column[]> => {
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
  },
);

export const getTableNames = withDBSessionAction(async (client, _session, filter: string): Promise<Table[]> => {
  const query = `select table_schema, table_name, table_type from information_schema.tables
where table_schema not in ('pg_catalog', 'information_schema') AND table_name like $1
order by table_name
LIMIT 50
`;
  const params = [`${filter}%`];
  const res = await client.query<Table>(query, params);
  return res.rows;
});
