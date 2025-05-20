import { newClient } from '@/lib/core/server/db';
import type { NextRequest } from 'next/server';
import QueryStream from 'pg-query-stream';
import { stringify } from 'csv-stringify';
import { Readable } from 'node:stream';

export async function GET(_req: NextRequest) {
  const client = await newClient();

  try {
    const query = new QueryStream('SELECT * FROM cdm_ad_summary_v limit 1000'); // customize your query
    const dbStream = client.query(query);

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
