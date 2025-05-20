/* Copyright (c) 2024-present Wayvo Corp. */

'use server';

import type { Filters } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import { startOfDay } from 'date-fns';
import { addDays } from 'date-fns';
import { parseISO } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL_BEFORE_FILTER = `select count(1) as value,aging as label,region from (
select v.region, 
case when no_of_days between 0 and 75 then '0-75' when no_of_Days between 76 and 90 then '76-90'  when status ='Paid In Full' then 'Paid' else 'Over 90' end as Aging  
from dwh.wv_ar_aging_vw  v
where customer_name = $1
	AND due_date >= $2::date
	AND due_date < $3::date)
  group by region, aging`;

export interface ARAgingChartData {
  label: string;
  region: string;
  value: number;
}

export const getARAgingChartData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<ARAgingChartData[]> => {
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
  const data = await client.query<ARAgingChartData>(sql.join('\n'), params);
  return data.rows;
};
