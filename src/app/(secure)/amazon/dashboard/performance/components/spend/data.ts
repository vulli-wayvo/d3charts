'use server';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import type { Filters } from '../performance-overview/data';
import { startOfYear } from 'date-fns';
import { addDays } from 'date-fns';
import { endOfYear } from 'date-fns';
import { parseISO } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL_BEFORE_FILTER = `SELECT	counter_name AS name,
	SUM(TOTAL_BILL_AMOUNT) AS value
FROM
	dwh.wv_spend_details_vw
WHERE
	CUSTOMER_NAME = $1
	AND COUNTER_DATE >= $2
	AND COUNTER_DATE <= $3`;
const SQL_AFTER_FILTER = `GROUP BY 1`;

export interface SpendData {
  name: string;
  value: number;
}

export const getSpendData = async (client: PoolClient, session: Session, filters: Filters): Promise<SpendData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const { toDate, region, state, site } = filters;
  if (!toDate) {
    return [];
  }
  const startDate = startOfYear(parseISO(toDate));
  const endDate = addDays(endOfYear(parseISO(toDate)), 1);
  const params = [customerName, startDate.toISOString(), endDate.toISOString()];
  const sql = [SQL_BEFORE_FILTER];
  if (region) {
    params.push(region);
    sql.push(`AND region = $${params.length}`);
  }
  if (state) {
    params.push(state);
    sql.push(`AND state = $${params.length}`);
  }
  if (site) {
    params.push(site);
    sql.push(`AND site_name = $${params.length}`);
  }
  sql.push(SQL_AFTER_FILTER);
  // if (process.env.NODE_ENV === 'development') {
  //   console.log(sql.join('\n'), params);
  // }
  const data = await client.query<SpendData>(sql.join('\n'), params);
  return data.rows;
};
