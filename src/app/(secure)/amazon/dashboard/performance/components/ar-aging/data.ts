'use server';
import type { Filters } from '../performance-overview/data';
import { addDays, endOfYear, parseISO, startOfYear } from 'date-fns';
import type { PoolClient } from 'pg';
import type { Session } from 'next-auth';
import { checkAndGetCustomerName } from '@/lib/server/profile';

const SQL_BEFORE_FILTER = `SELECT
	CASE
		WHEN NO_OF_DAYS BETWEEN 0 AND 75  THEN '0-75'
		WHEN NO_OF_DAYS BETWEEN 76 AND 90  THEN '76-90'
		ELSE 'Over 90'
	END AS aging,
	COUNT(1) AS total
FROM
	DWH.wv_ar_aging_vw V
WHERE
	CUSTOMER_NAME = $1
	AND DUE_DATE >= $2
	AND DUE_DATE < $3`;
const SQL_AFTER_FILTER = `GROUP BY 1`;

export interface ArAgingData {
  aging: string; // ISO 8601 date string, e.g., "2025-04-06"
  total: number;
}

export const getArAgingData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<ArAgingData[]> => {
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
  const data = await client.query<ArAgingData>(sql.join('\n'), params);
  return data.rows;
};
