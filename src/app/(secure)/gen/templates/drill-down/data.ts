import type { State } from '../../types';

export default ({ dsName, tableName, schemaName }: State) => {
  return `/* Copyright (c) 2024-present Wayvo Corp. */

'use server';

import type { Filters } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';
import { checkAndGetCustomerName } from '@/lib/server/profile';
import { startOfYear } from 'date-fns';
import { addDays } from 'date-fns';
import { endOfYear } from 'date-fns';
import { parseISO } from 'date-fns';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';

const SQL_BEFORE_FILTER = \`SELECT	sum(worked_ot) as worked_ot, sum(billed_ot) as billed_ot,
sum(counter_hours) as counter_hours, sum(dark_hours) as dark_hours
FROM
	${schemaName}.${tableName}
WHERE
	customer_name = $1
	AND counter_date >= $2
	AND counter_date < $3\`;

interface _SQLData {
  worked_ot: number;
  billed_ot: number;
  counter_hours: number;
  dark_hours: number;
}

export interface ${dsName}ChartData {
  label: string;
  value: number;
}

export const get${dsName}ChartData = async (
  _client: PoolClient,
  session: Session,
  filters: Filters,
): Promise<${dsName}ChartData[]> => {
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
    sql.push(\`AND region = $\${params.length}\`);
  }
  if (state) {
    params.push(state);
    sql.push(\`AND state = $\${params.length}\`);
  }
  if (site) {
    params.push(site);
    sql.push(\`AND site_name = $\${params.length}\`);
  }
  // const data = await client.query<_SQLData>(sql.join('\\n'), params);
  // const rows: ${dsName}ChartData[] = [];
  // const row = data.rows[0];
  // if (row) {
  //   rows.push({
  //     label: 'Change Me! 1',
  //     value: (row.counter_hours ?? 0) - (row.worked_ot ?? 0) + (row.billed_ot ?? 0),
  //   });
  //   rows.push({ label: 'Change Me! 2', value: (row.worked_ot ?? 0) - (row.billed_ot ?? 0) });
  //   rows.push({ label: 'Change Me! 3', value: row.dark_hours ?? 0 });
  // }
  // return rows;

  return [
    { label: 'Change Me! 1', value: 100 },
    { label: 'Change Me! 2', value: 200 },
    { label: 'Change Me! 3', value: 300 },
  ];
};`;
};
