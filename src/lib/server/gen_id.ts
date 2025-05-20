import { customAlphabet } from 'nanoid';
import { format } from 'date-fns';
import type { PoolClient } from 'pg';

const nanoid = customAlphabet('23456789ABCDEFGHKMNPQRSTUVWXYZ', 5);

export async function genWorkRequestId(client: PoolClient) {
  while (true) {
    const id = `W${format(new Date(), 'yyMM')}-${nanoid()}`;
    const result = await client.query(`SELECT 'Y' AS y FROM cop_work_requests WHERE work_request_id = $1`, [id]);
    if (result.rows[0]?.y !== 'Y') {
      return id;
    }
  }
}
