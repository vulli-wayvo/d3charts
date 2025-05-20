'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell, { makeCurrentRowIndicatorColumn } from '@/components/core/table/table-cell';
import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useWVPerformanceOverviewDetailsVTableColumns(
  store: Store<WVPerformanceOverviewDetailsV>,
): AccessorKeyColumnDef<WVPerformanceOverviewDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<WVPerformanceOverviewDetailsV>[] = [
      makeCurrentRowIndicatorColumn(store),
      {
        accessorKey: 'counterDate',
        meta: {
          label: 'Counter Date',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="counterDate" title="Week Start Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="counterDate" {...props} />,
      },
      {
        accessorKey: 'state',
        meta: {
          label: 'State',
        },
        size: 60,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="state" title="State" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="state" {...props} />,
      },
      {
        accessorKey: 'siteName',
        meta: {
          label: 'Site',
        },
        size: 300,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="siteName" title="Site Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="siteName" {...props} />,
      },
      {
        accessorKey: 'counterHours',
        meta: {
          label: 'Counter Hours',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="counterHours" title="HPW" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="counterHours" {...props} />,
      },
      {
        accessorKey: 'hoursWorkedNonNBOT',
        meta: {
          label: 'Hours Worked Non NBOT',
        },
        size: 120,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="hoursWorkedNonNBOT" title="HW Non-NBOT" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="hoursWorkedNonNBOT" {...props} />,
      },
      {
        accessorKey: 'nbot',
        meta: {
          label: 'NBOT',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="nbot" title="HW NBOT" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="nbot" {...props} />,
      },
      {
        accessorKey: 'darkHours',
        meta: {
          label: 'Dark Hours',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="darkHours" title="Dark Hours" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="darkHours" {...props} />,
      },
      {
        accessorKey: 'nbotPct',
        meta: {
          label: 'NBOT Pct',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="nbotPct" title="NBOT %" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="nbotPct" {...props} />,
      },
      {
        accessorKey: 'fillRate',
        meta: {
          label: 'FillRate Pct',
        },
        size: 120,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="fillRate" title="Fill Rate %" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="fillRate" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
