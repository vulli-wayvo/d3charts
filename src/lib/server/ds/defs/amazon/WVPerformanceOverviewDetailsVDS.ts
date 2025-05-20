/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import { checkAndGetCustomerName } from '@/lib/server/profile';

export const WVPerformanceOverviewDetailsVDS: DataSource<WVPerformanceOverviewDetailsV> = {
  ...DefaultDataSource,
  id: 'WVPerformanceOverviewDetailsV',
  tableName: 'wv_performance_details_v',
  schema: 'dwh',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'billedOt',
      name: 'Billed Ot',
      type: 'Number',
      column: 'billed_ot',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'counterHours',
      name: 'Counter Hours',
      type: 'Number',
      column: 'counter_hours',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'customerName',
      name: 'Customer Name',
      type: 'Text',
      column: 'customer_name',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'darkHours',
      name: 'Dark Hours',
      type: 'Number',
      column: 'dark_hours',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'counterDate',
      name: 'Counter Date',
      type: 'Date',
      column: 'counter_date',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'region',
      name: 'Region',
      type: 'Text',
      column: 'region',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'siteName',
      name: 'Site Name',
      type: 'Text',
      column: 'site_name',
      excludeTime: true,
      primary: true,
    },
    {
      ...DefaultAttribute,
      code: 'state',
      name: 'State',
      type: 'Text',
      column: 'state',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'workedOt',
      name: 'Worked Ot',
      type: 'Number',
      column: 'worked_ot',
      excludeTime: true,
    },
    {
      ...DefaultAttribute,
      code: 'nbot',
      name: 'Non Billable Ot',
      type: 'Number',
      column: 'worked_ot',
      excludeTime: true,
      calculated: true,
    },
    {
      ...DefaultAttribute,
      code: 'hoursWorkedNonNBOT',
      name: 'Hours Worked Non NBOT',
      type: 'Number',
      column: 'worked_ot',
      excludeTime: true,
      calculated: true,
    },
    {
      ...DefaultAttribute,
      code: 'nbotPct',
      name: 'NBOT Pct',
      type: 'Number',
      column: 'worked_ot',
      excludeTime: true,
      calculated: true,
    },
    {
      ...DefaultAttribute,
      code: 'fillRate',
      name: 'Fill Rate',
      type: 'Number',
      column: 'worked_ot',
      excludeTime: true,
      calculated: true,
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
  preQuery: async ({ query, session }) => {
    const customerName = checkAndGetCustomerName(session);
    query.data = { ...query.data, customerName };
    return query;
  },
  postQuery: async ({ rows }) => {
    rows.forEach((row) => {
      row.nbot = row.workedOt ? row.workedOt - (row.billedOt || 0) : 0;
      row.hoursWorkedNonNBOT = row.counterHours ? row.counterHours - (row.nbot || 0) : 0;
      row.nbotPct = row.nbot ? Number(((row.nbot * 100) / (row.counterHours || 0)).toFixed(2)) : 0;
      row.fillRate = row.counterHours
        ? Number(((row.counterHours * 100) / ((row.darkHours || 0) + row.counterHours)).toFixed(2))
        : 0;
    });
    return rows;
  },
};
