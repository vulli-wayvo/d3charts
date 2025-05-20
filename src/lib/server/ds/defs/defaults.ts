/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Attribute } from '@/lib/core/common/ds/types/Attribute';
import type { TableDataSource } from '@/lib/core/common/ds/types/DataSource';
import type { DataSourceAccess } from '@/lib/core/common/ds/types/DataSourceAccess';

export const DefaultDataSource: Omit<
  TableDataSource<any>,
  'id' | 'description' | 'tableName' | 'attributes' | 'access' | 'externalType' | 'externalId'
> = {
  type: 'Table',
  logLevel: 'ERROR' as const,
  skipQueryForUpdate: false,
  readOnly: false,
  rowType: [],
};

export const DefaultAttribute: Omit<Attribute<any>, 'code' | 'name'> = {
  type: 'Text',
  insert: true,
  update: true,
  select: true,
  export: true,
  query: true,
  audit: true,
  optional: true,
  maxLength: 40,
};

export const DefaultCalculatedAttribute: Omit<Attribute<any>, 'code' | 'name'> = {
  type: 'Text',
  insert: false,
  update: false,
  select: true,
  export: true,
  query: true,
  audit: false,
  optional: true,
  maxLength: 40,
  calculated: true,
};

export const DefaultFullAccess: Omit<DataSourceAccess, 'roleCode'> = {
  query: true,
  insert: true,
  update: true,
  delete: true,
  export: true,
};

export const DefaultReadOnlyAccess: Omit<DataSourceAccess, 'roleCode'> = {
  query: true,
};
