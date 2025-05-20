'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPWorkRequestShiftsTableColumns(
  store: Store<COPWorkRequestShifts>,
): AccessorKeyColumnDef<COPWorkRequestShifts>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPWorkRequestShifts>[] = [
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
        accessorKey: 'dayOfWeek',
        meta: {
          label: 'Day Of Week',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="dayOfWeek" title="Day Of Week" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="dayOfWeek" {...props} />,
      },
      {
        accessorKey: 'endTime',
        meta: {
          label: 'End Time',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Time" store={store} accessorKey="endTime" title="End Time" />;
        },
        cell: (props) => <TableCell type="Time" attributeCode="endTime" {...props} />,
      },
      {
        accessorKey: 'guardsRequired',
        meta: {
          label: 'Guards Required',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="guardsRequired" title="Guards Required" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="guardsRequired" {...props} />,
      },
      {
        accessorKey: 'isHolidayShift',
        meta: {
          label: 'Is Holiday Shift',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Boolean" store={store} accessorKey="isHolidayShift" title="Is Holiday Shift" />
          );
        },
        cell: (props) => <TableCell type="Boolean" attributeCode="isHolidayShift" {...props} />,
      },
      {
        accessorKey: 'shiftDate',
        meta: {
          label: 'Shift Date',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="shiftDate" title="Shift Date" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="shiftDate" {...props} />,
      },
      {
        accessorKey: 'shiftId',
        meta: {
          label: 'Shift Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="shiftId" title="Shift Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="shiftId" {...props} />,
      },
      {
        accessorKey: 'startTime',
        meta: {
          label: 'Start Time',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Time" store={store} accessorKey="startTime" title="Start Time" />;
        },
        cell: (props) => <TableCell type="Time" attributeCode="startTime" {...props} />,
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
