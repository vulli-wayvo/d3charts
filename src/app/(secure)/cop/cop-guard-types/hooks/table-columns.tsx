'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPGuardTypes } from '@/lib/common/ds/types/cop/COPGuardTypes';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPGuardTypesTableColumns(
  store: Store<COPGuardTypes>,
): AccessorKeyColumnDef<COPGuardTypes>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPGuardTypes>[] = [
      {
        accessorKey: 'baseHourlyRate',
        meta: {
          label: 'Base Hourly Rate',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="baseHourlyRate" title="Base Hourly Rate" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="baseHourlyRate" {...props} />,
      },
      {
        accessorKey: 'description',
        meta: {
          label: 'Description',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="description" title="Description" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="description" {...props} />,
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
        accessorKey: 'holidayRateMultiplier',
        meta: {
          label: 'Holiday Rate Multiplier',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="holidayRateMultiplier"
              title="Holiday Rate Multiplier"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="holidayRateMultiplier" {...props} />,
      },
      {
        accessorKey: 'name',
        meta: {
          label: 'Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="name" title="Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="name" {...props} />,
      },
      {
        accessorKey: 'overtimeMultiplier',
        meta: {
          label: 'Overtime Multiplier',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="overtimeMultiplier"
              title="Overtime Multiplier"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="overtimeMultiplier" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
