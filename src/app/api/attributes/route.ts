import { DataSources } from '@/lib/server/ds/defs';
import { getUserSession } from '@/lib/core/server/session';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ status: 'ERROR', message: 'Not authenticated' }, { status: 401 });
  }

  const { ds: dsName } = (await req.json()) as {
    ds: string;
  };
  const ds = DataSources[dsName];
  if (!ds) {
    return NextResponse.json({ status: 'ERROR', message: `Data source ${dsName} not found!` }, { status: 404 });
  }
  const attributes = ds.attributes;
  return NextResponse.json({ status: 'OK', attributes });
}
