import type { Session } from 'next-auth';
import type { Attribute } from './Attribute';
import type { DataSourceAccess } from './DataSourceAccess';
import type { DBRow, Query, Row } from './filter';
import type { PoolClient } from 'pg';

export type ISODateString = string;
export type ISOTimeString = string;
export type ISODateTimeString = string;

type BaseDataSource<T extends object> = {
  type: 'Table' | 'External';
  id: string;
  description?: string;
  logLevel?: string;
  skipQueryForUpdate?: boolean;
  readOnly?: boolean;
  attributes: Array<Attribute<T>>;
  access: Array<DataSourceAccess>;
  preQuery?: (props: { query: Query<T>; session: Session; client: PoolClient }) => Promise<Query<T>>;
  preQuery2?: (props: { query: Query<T>; sql: string; params: any[]; session: Session; client: PoolClient }) => {
    sql: string;
    params: any[];
  };
  beforeUpdate?: (props: {
    rows: DBRow<T>[];
    session: Session;
    client: PoolClient;
  }) => Promise<{ rows: DBRow<T>[]; skipDML?: boolean }>;
  beforeInsert?: (props: {
    rows: DBRow<T>[];
    session: Session;
    client: PoolClient;
  }) => Promise<{ rows: DBRow<T>[]; skipDML?: boolean }>;
  beforeDelete?: (props: { rows: DBRow<T>[]; session: Session; client: PoolClient }) => Promise<DBRow<T>[]>;
  afterInsert?: (props: { rows: DBRow<T>[]; session: Session; client: PoolClient }) => Promise<DBRow<T>[]>;
  afterDelete?: (props: { rows: DBRow<T>[]; session: Session; client: PoolClient }) => Promise<DBRow<T>[]>;
  afterUpdate?: (props: { rows: DBRow<T>[]; session: Session; client: PoolClient }) => Promise<DBRow<T>[]>;
  postQuery?: (props: {
    query: Query<T>;
    rows: DBRow<T>[];
    session: Session;
    client: PoolClient;
  }) => Promise<DBRow<T>[]>;
  validateOne?: (props: { row: Row<T>; session: Session; client: PoolClient }) => Promise<Row<T>>;
  rowType: T[];
};

export type TableDataSource<T extends object> = BaseDataSource<T> & {
  type: 'Table';
  tableName: string;
  schema?: string;
};

export type ExternalDataSource<T extends object> = BaseDataSource<T> & {
  type: 'External';
  externalType: string;
  externalId: string;
};

export type DataSource<T extends object> = TableDataSource<T> | ExternalDataSource<T>;
