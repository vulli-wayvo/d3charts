/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';
import type {} from '@/lib/core/common/ds/types/filter';
import { getErrorMessage, UserError } from '@/lib/core/common/error';
import { newClient } from '@/lib/core/server/db';
import {} from '@/lib/core/server/ds';
import logger from '@/lib/core/server/logger';
import { NextResponse } from 'next/server';
import { DatabaseError } from 'pg';
import { auth } from '@/auth';
import type { ActionName, ActionParams } from '@/lib/server/actions';
import invokeAction from '@/lib/server/actions';

function parseActionRequest<T extends ActionName>(body: unknown): [T, ActionParams<T>] {
  const [action, ...rest] = body as [T, ...unknown[]];
  return [action, rest as ActionParams<T>];
}

export async function POST<T extends ActionName>(req: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ status: 'ERROR', message: 'Not authenticated' }, { status: 401 });
  }

  const [action, params] = parseActionRequest<T>(await req.json());

  const client = await newClient();
  try {
    await client.query('BEGIN');
    const result = await invokeAction(client, session, action, ...params);
    await client.query('COMMIT');
    return NextResponse.json({ status: 'OK', result });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error instanceof UserError) {
      return NextResponse.json({ status: 'ERROR', error: error.message }, { status: 200 });
    }
    if (error instanceof DatabaseError) {
      if (error.code === '42P01') {
        return NextResponse.json(
          { status: 'ERROR', error: `Missing or invalid table specified for action ${action}!` },
          { status: 200 },
        );
      }
    }
    logger.error(error);
    return NextResponse.json({ status: 'ERROR', error: getErrorMessage(error) }, { status: 200 });
  } finally {
    client.release();
  }
}
