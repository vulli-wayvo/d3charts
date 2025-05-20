'use server';
import type { Filters } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';
import { addDays, parseISO, startOfDay } from 'date-fns';
import type { PoolClient } from 'pg';
import type { Session } from 'next-auth';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import type { ToursByStatusData } from '../tours-by-status/data';

const SQL_BEFORE_FILTER = `select count(1) as value, time_range as label from dwh.wv_tour_details_vw
WHERE
	client_name = $1
	AND start_date_local >= $2
	AND start_date_local < $3`;
const SQL_AFTER_FILTER = `group by time_range`;

export interface ToursByFrequencyData {
  value: number;
  label: string;
}

export const getToursByFrequencyData = async (
  client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<ToursByFrequencyData[]> => {
  const customerName = checkAndGetCustomerName(session);
  const { toDate, region, state, site } = filters;
  if (!toDate) {
    return [];
  }
  const startDate = startOfDay(parseISO(toDate));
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
  const data = await client.query<ToursByStatusData>(sql.join('\n'), params);
  return data.rows;
};
