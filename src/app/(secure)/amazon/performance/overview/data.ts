'use server';

import type { Filters } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import { startOfDay } from 'date-fns';
import { addDays } from 'date-fns';
import { parseISO } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL_BEFORE_FILTER = `SELECT	sum(worked_ot) as worked_ot, sum(billed_ot) as billed_ot,
sum(counter_hours) as counter_hours, sum(dark_hours) as dark_hours
FROM
	dwh.wv_performance_details_v
WHERE
	CUSTOMER_NAME = $1
	AND COUNTER_DATE >= $2::date
	AND COUNTER_DATE < $3::date`;

interface SQLData {
  worked_ot: number;
  billed_ot: number;
  counter_hours: number;
  dark_hours: number;
}

export interface PerformanceOverviewChartData {
  hourType: string;
  hours: number;
}

export const getPerformanceOverviewChartData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<PerformanceOverviewChartData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const { toDate, fromDate, region, state, site } = filters;
  if (!toDate) {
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
  if (site) {
    params.push(site);
    sql.push(`AND site_name = $${params.length}`);
  }
  const data = await client.query<SQLData>(sql.join('\n'), params);
  const rows: PerformanceOverviewChartData[] = [];
  const row = data.rows[0];
  if (row) {
    rows.push({
      hourType: 'Hours Worked Non-NBOT',
      hours: (row.counter_hours ?? 0) - (row.worked_ot ?? 0) + (row.billed_ot ?? 0),
    });
    rows.push({ hourType: 'Hours Worked NBOT', hours: (row.worked_ot ?? 0) - (row.billed_ot ?? 0) });
    rows.push({ hourType: 'Dark Hours', hours: row.dark_hours ?? 0 });
  }
  return rows;
};
