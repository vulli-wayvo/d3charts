'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { Users } from '@/lib/common/ds/types/core/Users';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useTableColumns(store: Store<Users>): AccessorKeyColumnDef<Users>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<Users>[] = [
      {
        accessorKey: 'apiKey',
        meta: {
          label: 'Api Key',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="apiKey" title="Api Key" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="apiKey" {...props} />,
      },
      {
        accessorKey: 'displayName',
        meta: {
          label: 'Display Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="displayName" title="Display Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="displayName" {...props} />,
      },
      {
        accessorKey: 'email',
        meta: {
          label: 'Email',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="email" title="Email" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="email" {...props} />,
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
        accessorKey: 'failedLoginAttempts',
        meta: {
          label: 'Failed Login Attempts',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Number"
              store={store}
              accessorKey="failedLoginAttempts"
              title="Failed Login Attempts"
            />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="failedLoginAttempts" {...props} />,
      },
      {
        accessorKey: 'ipAddress',
        meta: {
          label: 'Ip Address',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="ipAddress" title="Ip Address" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="ipAddress" {...props} />,
      },
      {
        accessorKey: 'lastFailedLogin',
        meta: {
          label: 'Last Failed Login',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Date" store={store} accessorKey="lastFailedLogin" title="Last Failed Login" />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="lastFailedLogin" {...props} />,
      },
      {
        accessorKey: 'lastFailedLoginIpAddress',
        meta: {
          label: 'Last Failed Login Ip Address',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="lastFailedLoginIpAddress"
              title="Last Failed Login Ip Address"
            />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="lastFailedLoginIpAddress" {...props} />,
      },
      {
        accessorKey: 'lastLogin',
        meta: {
          label: 'Last Login',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Date" store={store} accessorKey="lastLogin" title="Last Login" />;
        },
        cell: (props) => <TableCell type="Date" attributeCode="lastLogin" {...props} />,
      },
      {
        accessorKey: 'locationName',
        meta: {
          label: 'Location Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="locationName" title="Location Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="locationName" {...props} />,
      },
      {
        accessorKey: 'locked',
        meta: {
          label: 'Locked',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Boolean" store={store} accessorKey="locked" title="Locked" />;
        },
        cell: (props) => <TableCell type="Boolean" attributeCode="locked" {...props} />,
      },
      {
        accessorKey: 'picture',
        meta: {
          label: 'Picture',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="picture" title="Picture" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="picture" {...props} />,
      },
      /* Ignored column settings of type jsonb! */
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
        accessorKey: 'userId',
        meta: {
          label: 'User Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="userId" title="User Id" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="userId" {...props} />,
      },
      {
        accessorKey: 'userName',
        meta: {
          label: 'User Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="userName" title="User Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="userName" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
