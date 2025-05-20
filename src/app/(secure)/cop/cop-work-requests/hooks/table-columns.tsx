'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPWorkRequestsTableColumns(
  store: Store<COPWorkRequests>,
): AccessorKeyColumnDef<COPWorkRequests>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPWorkRequests>[] = [
      {
        accessorKey: 'affiliateBillRate',
        meta: {
          label: 'Affiliate Bill Rate',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="affiliateBillRate"
              title="Affiliate Bill Rate"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="affiliateBillRate" {...props} />,
      },
      {
        accessorKey: 'affiliateId',
        meta: {
          label: 'Affiliate Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="affiliateId" title="Affiliate Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="affiliateId" {...props} />,
      },
      {
        accessorKey: 'clientBillRate',
        meta: {
          label: 'Client Bill Rate',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="clientBillRate" title="Client Bill Rate" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="clientBillRate" {...props} />,
      },
      {
        accessorKey: 'clientId',
        meta: {
          label: 'Client Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="clientId" title="Client Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="clientId" {...props} />,
      },
      {
        accessorKey: 'endDate',
        meta: {
          label: 'End Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="endDate" title="End Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="endDate" {...props} />,
      },
      {
        accessorKey: 'guardTypeId',
        meta: {
          label: 'Guard Type Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="guardTypeId" title="Guard Type Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="guardTypeId" {...props} />,
      },
      {
        accessorKey: 'includesHoliday',
        meta: {
          label: 'Includes Holiday',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Boolean"
              store={store}
              accessorKey="includesHoliday"
              title="Includes Holiday"
            />
          );
        },
        cell: (props) => <TableCell type="Boolean" attributeCode="includesHoliday" {...props} />,
      },
      {
        accessorKey: 'locationId',
        meta: {
          label: 'Location Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="locationId" title="Location Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="locationId" {...props} />,
      },
      {
        accessorKey: 'startDate',
        meta: {
          label: 'Start Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="startDate" title="Start Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="startDate" {...props} />,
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
        accessorKey: 'totalGuardsRequired',
        meta: {
          label: 'Total Guards Required',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="totalGuardsRequired"
              title="Total Guards Required"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="totalGuardsRequired" {...props} />,
      },
      {
        accessorKey: 'workDuration',
        meta: {
          label: 'Work Duration',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="workDuration" title="Work Duration" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="workDuration" {...props} />,
      },
      {
        accessorKey: 'workRequestId',
        meta: {
          label: 'Work Request Id',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="workRequestId" title="Work Request Id" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="workRequestId" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
