import type { PoolClient } from 'pg';
import { getErrorMessage } from '@/lib/core/common/error';
import { newClient } from './db';
import type { Session } from 'next-auth';
import { auth } from '@/auth';

export const withDB = (callback: (client: PoolClient, request: Request) => Promise<Response>) => {
  return async function POST(request: Request) {
    const client = await newClient();
    try {
      const response = await callback(client, request);
      if (response.body instanceof ReadableStream) {
        const { readable, writable } = new TransformStream();
        const stream = response.body;
        stream.pipeTo(writable).finally(async () => {
          closeClient(client);
        });
        const newResponse = new Response(readable);
        for (const [key, value] of response.headers.entries()) {
          newResponse.headers.set(key, value);
        }
        return newResponse;
      } else {
        closeClient(client);
        return response;
      }
    } catch (error) {
      closeClient(client);
      return Response.json({ status: 'ERROR', error: getErrorMessage(error) }, { status: 500 });
    }
  };
};

export const withDBSessionRoute = (
  callback: (client: PoolClient, session: Session, req: Request) => Promise<Response>,
) => {
  return async function POST(req: Request) {
    const session = await auth();
    if (!session) {
      return Response.json({ status: 'ERROR', error: 'Unauthorized' }, { status: 401 });
    }
    const client = await newClient();
    const response = await callback(client, session, req);
    closeClient(client);
    return response;
  };
};

export interface ErrorResponse {
  status: 'ERROR';
  error: string;
}

export function isErrorResponse(value: unknown): value is ErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    value.status === 'ERROR' &&
    'error' in value &&
    typeof value.error === 'string'
  );
}

export const withDBSessionAction = <Args extends unknown[], Output>(
  callback: (client: PoolClient, session: Session, ...args: Args) => Promise<Output>,
) => {
  return async function action(...args: Args): Promise<Output | ErrorResponse> {
    const session = await auth();
    if (!session) {
      return { status: 'ERROR', error: 'Unauthorized' };
    }
    const client = await newClient();
    try {
      const response = await callback(client, session, ...args);
      client.query('COMMIT');
      return response;
    } catch (error) {
      client.query('ROLLBACK');
      return { status: 'ERROR', error: getErrorMessage(error) };
    } finally {
      closeClient(client);
    }
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const withSessionAction = <Args extends any[], Output>(
  callback: (session: Session, ...args: Args) => Promise<Output>,
) => {
  return async function action(...args: Args): Promise<Output | ErrorResponse> {
    const session = await auth();
    if (!session) {
      return { status: 'ERROR', error: 'Unauthorized' };
    }
    try {
      const response = await callback(session, ...args);
      return response;
    } catch (error) {
      return { status: 'ERROR', error: getErrorMessage(error) };
    }
  };
};

function closeClient(client: PoolClient) {
  try {
    client.query('ROLLBACK');
  } catch (error) {
    console.error('Error rolling back transaction', error);
  } finally {
    client.release();
  }
}
