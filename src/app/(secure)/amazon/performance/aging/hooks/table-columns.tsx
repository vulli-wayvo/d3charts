/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell, { makeCurrentRowIndicatorColumn } from '@/components/core/table/table-cell';
import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useARAgingTableColumns(store: Store<ARAging>): AccessorKeyColumnDef<ARAging>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<ARAging>[] = [
      makeCurrentRowIndicatorColumn(store),
      {
        accessorKey: 'tranId',
        meta: {
          label: 'Tran Id',
        },
        size: 100,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="tranId" title="Tran Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="tranId" {...props} />,
      },
      {
        accessorKey: 'periodName',
        meta: {
          label: 'Period Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="periodName" title="Period Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="periodName" {...props} />,
      },
      {
        accessorKey: 'siteName',
        meta: {
          label: 'Site Name',
        },
        size: 200,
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
        size: 200,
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
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="region" title="Region" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="region" {...props} />,
      },
      {
        accessorKey: 'status',
        meta: {
          label: 'Status',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="status" title="Status" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="status" {...props} />,
      },
      {
        accessorKey: 'noOfDays',
        meta: {
          label: 'No Of Days',
        },
        size: 90,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="noOfDays" title="No Of Days" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="noOfDays" {...props} />,
      },
      {
        accessorKey: 'startDate',
        meta: {
          label: 'Start Date',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="startDate" title="Start Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="startDate" {...props} />,
      },
      {
        accessorKey: 'tranDate',
        meta: {
          label: 'Tran Date',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="tranDate" title="Tran Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="tranDate" {...props} />,
      },
      {
        accessorKey: 'counterDate',
        meta: {
          label: 'Due Date',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="counterDate" title="Due Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="counterDate" {...props} />,
      },
      {
        accessorKey: 'endDate',
        meta: {
          label: 'End Date',
        },
        size: 110,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="endDate" title="End Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="endDate" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
