'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { WVSpendDetailsVw } from '@/lib/common/ds/types/amazon/WVSpendDetailsVw';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<WVSpendDetailsVw>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<WVSpendDetailsVw>[] = [
      {
        key: 'accrualProfile',
        label: 'Accrual Profile',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'billRates',
        label: 'Bill Rates',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'costRates',
        label: 'Cost Rates',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'counterDate',
        label: 'Counter Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'counterHours',
        label: 'Counter Hours',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'counterName',
        label: 'Counter Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'dateHired',
        label: 'Date Hired',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'employeeId',
        label: 'Employee Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'employeeStatus',
        label: 'Employee Status',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'fullName',
        label: 'Full Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'lastDayPaid',
        label: 'Last Day Paid',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'payType',
        label: 'Pay Type',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'region',
        label: 'Region',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'replace',
        label: 'Replace',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'scheduleFlag',
        label: 'Schedule Flag',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'siteName',
        label: 'Site Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'state',
        label: 'State',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'timesheetProfile',
        label: 'Timesheet Profile',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'totalBillAmount',
        label: 'Total Bill Amount',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'totalCostAmount',
        label: 'Total Cost Amount',
        type: 'Number',
        defaultOperator: 'eq',
      },
    ];
    return columns;
  }, [roles]);
}
