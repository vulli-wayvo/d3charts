'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { WVSpendDetailsVw } from '@/lib/common/ds/types/amazon/WVSpendDetailsVw';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useWVSpendDetailsVwTableColumns(
  store: Store<WVSpendDetailsVw>,
): AccessorKeyColumnDef<WVSpendDetailsVw>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<WVSpendDetailsVw>[] = [
      {
        accessorKey: 'counterDate',
        meta: {
          label: 'Counter Date',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="counterDate" title="Counter Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="counterDate" {...props} />,
      },
      {
        accessorKey: 'siteName',
        meta: {
          label: 'Site Name',
        },
        size: 300,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="siteName" title="Site Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="siteName" {...props} />,
      },
      {
        accessorKey: 'state',
        meta: {
          label: 'State',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="state" title="State" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="state" {...props} />,
      },
      {
        accessorKey: 'region',
        meta: {
          label: 'Region',
        },
        size: 100,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="region" title="Region" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="region" {...props} />,
      },
      {
        accessorKey: 'employeeId',
        meta: {
          label: 'Employee Id',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="employeeId" title="Employee Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="employeeId" {...props} />,
      },
      {
        accessorKey: 'fullName',
        meta: {
          label: 'Full Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="fullName" title="Full Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="fullName" {...props} />,
      },
      {
        accessorKey: 'counterName',
        meta: {
          label: 'Counter Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="counterName" title="Counter Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="counterName" {...props} />,
      },
      {
        accessorKey: 'counterHours',
        meta: {
          label: 'Counter Hours',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="counterHours" title="Counter Hours" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="counterHours" {...props} />,
      },
      {
        accessorKey: 'costRates',
        meta: {
          label: 'Cost Rates',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="costRates" title="Cost Rates" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="costRates" {...props} />,
      },
      {
        accessorKey: 'totalCostAmount',
        meta: {
          label: 'Total Cost Amount',
        },
        size: 100,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="totalCostAmount"
              title="Total Cost Amount"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="totalCostAmount" {...props} />,
      },
      {
        accessorKey: 'billRates',
        meta: {
          label: 'Bill Rates',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="billRates" title="Bill Rates" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="billRates" {...props} />,
      },
      {
        accessorKey: 'totalBillAmount',
        meta: {
          label: 'Total Bill Amount',
        },
        size: 100,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="totalBillAmount"
              title="Total Bill Amount"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="totalBillAmount" {...props} />,
      },
      {
        accessorKey: 'scheduleFlag',
        meta: {
          label: 'Schedule Flag',
        },
        size: 100,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="scheduleFlag" title="Schedule Flag" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="scheduleFlag" {...props} />,
      },
      {
        accessorKey: 'dateHired',
        meta: {
          label: 'Date Hired',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="dateHired" title="Date Hired" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="dateHired" {...props} />,
      },
      {
        accessorKey: 'employeeStatus',
        meta: {
          label: 'Employee Status',
        },
        size: 100,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="employeeStatus" title="Employee Status" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="employeeStatus" {...props} />,
      },
      {
        accessorKey: 'lastDayPaid',
        meta: {
          label: 'Last Day Paid',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="lastDayPaid" title="Last Day Paid" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="lastDayPaid" {...props} />,
      },
      {
        accessorKey: 'payType',
        meta: {
          label: 'Pay Type',
        },
        size: 100,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="payType" title="Pay Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="payType" {...props} />,
      },
      {
        accessorKey: 'replace',
        meta: {
          label: 'Replace',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="replace" title="Replace" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="replace" {...props} />,
      },
      {
        accessorKey: 'timesheetProfile',
        meta: {
          label: 'Timesheet Profile',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="timesheetProfile" title="Timesheet Profile" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="timesheetProfile" {...props} />,
      },
      {
        accessorKey: 'accrualProfile',
        meta: {
          label: 'Accrual Profile',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="accrualProfile" title="Accrual Profile" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="accrualProfile" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
