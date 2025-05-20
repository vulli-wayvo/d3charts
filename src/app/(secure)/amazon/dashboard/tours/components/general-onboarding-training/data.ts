'use server';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import { addDays, parseISO, startOfDay } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';
import type { Filters } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';

const SQL_BEFORE_FILTER = `select state, count(1) as total from  dwh.wv_general_onboarding_vw
where   customer_name = $1
and    course_date_started >= $2
AND    course_date_started < $3
and    course_title = 'ONB101-ALL: Metro One LPSG - General Onboarding (All Employees)'`;
const SQL_AFTER_FILTER = `GROUP BY 1`;

export interface GeneralOnboardingData {
  state: string; // ISO 8601 date string, e.g., "2025-04-06"
  total: number;
}

export const getGeneralOnboardingData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<GeneralOnboardingData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const { fromDate, toDate, region, state } = filters;
  if (!fromDate || !toDate) {
    return [];
  }
  const startDate = startOfDay(parseISO(fromDate));
  const endDate = addDays(startOfDay(parseISO(toDate)), 1);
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
  // if (site) {
  //   params.push(site);
  //   sql.push(`AND site_name = $${params.length}`);
  // }
  sql.push(SQL_AFTER_FILTER);
  const data = await client.query<GeneralOnboardingData>(sql.join('\n'), params);
  return data.rows;
};
