/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import type { Query, Row } from '@/lib/core/common/ds/types/filter';
import { getErrorMessage, UserError } from '@/lib/core/common/error';
import { newClient } from '@/lib/core/server/db';
import { postDataSource, queryDataSource } from '@/lib/core/server/ds';
import { DataSources } from '@/lib/server/ds/defs';
import logger from '@/lib/core/server/logger';
import { NextResponse } from 'next/server';
import { DatabaseError } from 'pg';
import { auth } from '@/auth';

export async function POST(req: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ status: 'ERROR', message: 'Not authenticated' }, { status: 401 });
  }

  const {
    ds: dsName,
    query,
    rows: rowsToPost,
    debug,
  } = (await req.json()) as {
    ds: string;
    query?: Query<any>;
    rows?: Row<any>[];
    debug?: boolean;
  };
  const ds = DataSources[dsName] as DataSource<any>;
  if (!ds) {
    return NextResponse.json({ status: 'ERROR', message: `Data source ${dsName} not found!` }, { status: 404 });
  }
  const client = await newClient();
  try {
    await client.query('BEGIN');
    const result = query
      ? await queryDataSource(client, session, ds, query)
      : await postDataSource(client, session, ds, rowsToPost ?? []);
    const { rows, elapsed, params, sql, count } = result;
    await client.query('COMMIT');
    if (debug) {
      return NextResponse.json({ status: 'OK', rows, elapsed, params, sql, count });
    } else {
      return NextResponse.json({ status: 'OK', rows, count });
    }
  } catch (error) {
    await client.query('ROLLBACK');
    if (error instanceof UserError) {
      return NextResponse.json({ status: 'ERROR', message: error.message }, { status: 200 });
    }
    if (error instanceof DatabaseError) {
      if (error.code === '42P01') {
        return NextResponse.json(
          { status: 'ERROR', message: `Missing or invalid table specified for data source ${dsName}!` },
          { status: 200 },
        );
      }
    }
    logger.error(error);
    return NextResponse.json({ status: 'ERROR', message: getErrorMessage(error) }, { status: 200 });
  } finally {
    client.release();
  }
}
