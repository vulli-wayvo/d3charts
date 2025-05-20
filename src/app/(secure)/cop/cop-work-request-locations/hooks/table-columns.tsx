'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPWorkRequestLocations } from '@/lib/common/ds/types/cop/COPWorkRequestLocations';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPWorkRequestLocationsTableColumns(
  store: Store<COPWorkRequestLocations>,
): AccessorKeyColumnDef<COPWorkRequestLocations>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPWorkRequestLocations>[] = [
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
      {
        accessorKey: 'workRequestLocationId',
        meta: {
          label: 'Work Request Location Id',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="workRequestLocationId"
              title="Work Request Location Id"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="workRequestLocationId" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
