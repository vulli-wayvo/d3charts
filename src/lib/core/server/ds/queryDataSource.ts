/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import type { DBRow, Query } from '@/lib/core/common/ds/types/filter';
import logger from '@/lib/core/server/logger';
import type { PoolClient } from 'pg';
import type { QueryResult } from './ds_types';
import { hasAccess } from './hasAccess';
import { QueryBuilder } from './QueryBuilder';
import { getErrorMessage } from '../../common/error';
import type { Session } from 'next-auth';

export async function queryDataSource<T extends object>(
  client: PoolClient,
  session: Session,
  ds: DataSource<T>,
  query: Query<T>,
): Promise<QueryResult<T>> {
  let localQuery = query;
  if (!(await hasAccess(ds, session, 'Query'))) {
    throw new Error(`Access denied! Query denied for data source ${ds.id}`);
  }
  const start = performance.now();
  const qb = new QueryBuilder<T>(ds);
  if (ds.preQuery) {
    localQuery = await ds.preQuery({ query, session, client });
  }
  qb.applyQuery(localQuery);
  let sql = localQuery.countOnly ? qb.getCountQuery() : qb.getQuery();
  let params = localQuery.countOnly ? qb.getCountParams() : qb.getParams();
  if (ds.preQuery2) {
    ({ sql, params } = ds.preQuery2({ query, sql, params, session, client }));
  }
  let result: QueryResult<T>;
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log('queryDatasource: sql: ', sql);
      console.log('queryDatasource: params: ', params);
    }
    result = await client.query<DBRow<T>>(sql, params);
  } catch (e) {
    logger.error(getErrorMessage(e));
    logger.error('sql: ', sql);
    logger.error(`params: ${JSON.stringify(params)}`);
    throw e;
  }
  let rows = result.rows;
  if (ds.postQuery && !localQuery.countOnly) {
    rows = await ds.postQuery({ query: localQuery, rows, session, client });
  }
  const elapsed = Math.round(performance.now() - start);
  const count = localQuery.countOnly ? ((rows[0] as unknown as { count: number })?.count ?? 0) : undefined;
  if (localQuery.countOnly) {
    logger.debug(`${ds.id}: fetched count: ${count} in ${elapsed} ms`);
  } else {
    logger.debug(`${ds.id}: fetched: ${rows.length} rows in ${elapsed} ms`);
  }
  return {
    rows,
    fields: result.fields,
    elapsed,
    sql,
    params,
    count,
  };
}
