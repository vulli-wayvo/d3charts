'use server';

import { withDBSessionAction } from '@/lib/core/server/withDB';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import { parseISO, startOfDay, addDays } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL_BEFORE_FILTER = `  SELECT (counter_date - EXTRACT(DOW FROM counter_date)::int)::date AS DATEWEEK,
         sum(counter_hours)                                       AS TOTAL,
         sum(worked_ot)                                           AS WORKED_OT,
         sum(billed_ot)                                           AS BILLED_OT,
         sum(dark_hours)                                             AS DARK_HOURS
		 from dwh.wv_performance_details_v
		 WHERE customer_name = $1
		 AND counter_date >= $2
  		 AND counter_date < $3`;
const SQL_AFTER_FILTER = `
GROUP BY 1`;

export interface PerformanceOverviewData {
  dateweek: string; // ISO 8601 date string, e.g., "2025-04-06"
  total: number;
  worked_ot: number;
  billed_ot: number;
  nbot: number;
  nonnbot: number;
  nbotpc: number; // percentage as decimal (e.g., 2.88)
  dark_hours: number;
  fillrate: number; // percentage as decimal (e.g., 100.00)
}

export interface Filters {
  fromDate: string;
  toDate: string;
  region?: string;
  state?: string;
  site?: string;
}

export const getPerformanceOverviewData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<PerformanceOverviewData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const { fromDate, toDate, region, state, site } = filters;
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
  if (site) {
    params.push(site);
    sql.push(`AND site_name = $${params.length}`);
  }
  sql.push(SQL_AFTER_FILTER);
  const data = await client.query<PerformanceOverviewData>(sql.join('\n'), params);
  const result = data.rows.map((row) => ({
    ...row,
    nbot: row.worked_ot - row.billed_ot,
    nonnbot: row.total - row.worked_ot + row.billed_ot,
    nbotpc: row.total ? ((row.worked_ot - row.billed_ot) * 100) / row.total : 0,
    fillrate: row.dark_hours + row.total ? (row.total * 100) / (row.dark_hours + row.total) : 0,
  }));
  return result;
};

export type Option = {
  label: string;
  value: string;
};

export const getSiteLOVData = withDBSessionAction(
  async (
    client,
    session,
  ): Promise<{
    states: { stateCode: string; region: string }[];
    regions: Option[];
    sites: { state: string; site: string }[];
  }> => {
    const customerName = checkAndGetCustomerName(session);
    const data = await client.query<{ stateCode: string; region: string }>(
      `SELECT a.state_code AS "stateCode",COALESCE(a.region, region_def.region::text) as region FROM dwh.dim_customer_regions a left join dwh.lut_metro_one_region region_def ON region_def.state::text = a.state_code::text
where customer_name = $1`,
      [customerName],
    );
    const regions = [...new Set(data.rows.map((row) => row.region))].map((region) => ({
      label: region,
      value: region,
    }));
    const siteData = await client.query<{ state: string; site: string }>(
      `select distinct name_location AS site, state
from dwh.dim_cost_center_details 
where name_customer = $1
and level = '4'`,
      [customerName],
    );

    return { states: data.rows, regions, sites: siteData.rows };
  },
);
