import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import { headers } from 'next/headers';
import { newClient } from './db';

let _counter = 0;

const CLIENTS = new Map<string, PoolClient>();

export async function newRequest() {
  _counter++;
  const id = crypto.randomUUID().toString();
  const client = await newClient();
  // console.log('client id', id, client == null, _counter);
  CLIENTS.set(id, client);
  return id;
}

export async function getClient(): Promise<PoolClient> {
  _counter++;
  const headersList = await headers();
  const id = headersList.get('x-request-id');
  // console.log('getClient id', id, _counter);
  if (!id) {
    throw new Error('x-request-id header is required');
  }
  const client = CLIENTS.get(id);
  if (!client) {
    throw new Error('client not found');
  }
  return client;
}

export async function releaseClient(id: string) {
  const client = CLIENTS.get(id);
  if (client) {
    await client.query('ROLLBACK');
    client.release();
    // console.log('releaseClient id', id);
    CLIENTS.delete(id);
  }
}
