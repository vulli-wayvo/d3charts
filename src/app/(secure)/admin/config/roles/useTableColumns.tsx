'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useTableColumns(store: Store<Roles>): AccessorKeyColumnDef<Roles>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<Roles>[] = [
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
        accessorKey: 'roleCode',
        meta: {
          label: 'Role Code',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="roleCode" title="Role Code" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="roleCode" {...props} />,
      },
      {
        accessorKey: 'roleName',
        meta: {
          label: 'Role Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="roleName" title="Role Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="roleName" {...props} />,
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
    ];
    return columns;
  }, [roles, store]);
}
