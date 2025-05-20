import { newClient } from '@/lib/core/server/db';
import { NextResponse, type NextRequest } from 'next/server';
import QueryStream from 'pg-query-stream';
import { stringify } from 'csv-stringify';
import { Readable } from 'node:stream';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import type { Query } from '@/lib/core/common/ds/types/filter';
import logger from '@/lib/core/server/logger';
import { getUserSession } from '@/lib/core/server/session';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import { RolesDataSource } from '@/lib/server/ds/defs/core/RolesDataSource';

export async function GET(req: NextRequest) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ status: 'ERROR', message: 'Not authenticated' }, { status: 401 });
  }
  const roleCode = req.nextUrl.searchParams.get('roleCode');
  const filters = req.nextUrl.searchParams.get('filters');
  const client = await newClient();

  try {
    const query: Query<Roles> = {
      filter: JSON.parse(filters ?? '[]'),
      data: {
        roleCode: roleCode ?? undefined,
      },
      sort: { roleCode: 1 },
    };
    const qb = new QueryBuilder<Roles>(RolesDataSource);
    qb.applyQuery(query);
    qb.skipPagination = true;
    const sql = qb.getQuery();
    const params = qb.getParams();
    logger.info(`csv-export sql: ${sql}`);
    logger.info(`csv-export params: ${params}`);
    const qs = new QueryStream(sql, params); // customize your query
    const dbStream = client.query(qs);

    const csvStream = stringify({
      header: true,
    });

    dbStream.on('error', (err) => {
      console.error('DB stream error:', err);
      csvStream.destroy(err);
      client.release();
    });

    dbStream.on('end', () => {
      client.release();
    });

    dbStream.pipe(csvStream);

    // Convert Node stream -> Web ReadableStream
    const webStream = Readable.toWeb(csvStream) as globalThis.ReadableStream<Uint8Array>;

    return new Response(webStream, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="export.csv"',
      },
    });
  } catch (err) {
    client.release();
    console.error('Unexpected error:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
