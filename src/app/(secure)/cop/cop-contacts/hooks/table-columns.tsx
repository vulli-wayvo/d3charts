'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPContactsTableColumns(store: Store<COPContacts>): AccessorKeyColumnDef<COPContacts>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPContacts>[] = [
      {
        accessorKey: 'accountStatus',
        meta: {
          label: 'Account Status',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="accountStatus" title="Account Status" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="accountStatus" {...props} />,
      },
      {
        accessorKey: 'contactId',
        meta: {
          label: 'Contact Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="contactId" title="Contact Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="contactId" {...props} />,
      },
      {
        accessorKey: 'contactType',
        meta: {
          label: 'Contact Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="contactType" title="Contact Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="contactType" {...props} />,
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
        accessorKey: 'firstName',
        meta: {
          label: 'First Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="firstName" title="First Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="firstName" {...props} />,
      },
      {
        accessorKey: 'isPrimaryContact',
        meta: {
          label: 'Is Primary Contact',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Boolean"
              store={store}
              accessorKey="isPrimaryContact"
              title="Is Primary Contact"
            />
          );
        },
        cell: (props) => <TableCell type="Boolean" attributeCode="isPrimaryContact" {...props} />,
      },
      {
        accessorKey: 'lastName',
        meta: {
          label: 'Last Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="lastName" title="Last Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="lastName" {...props} />,
      },
      {
        accessorKey: 'phoneNumber',
        meta: {
          label: 'Phone Number',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="phoneNumber" title="Phone Number" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="phoneNumber" {...props} />,
      },
      {
        accessorKey: 'referenceId',
        meta: {
          label: 'Reference Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="referenceId" title="Reference Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="referenceId" {...props} />,
      },
      {
        accessorKey: 'referenceType',
        meta: {
          label: 'Reference Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="referenceType" title="Reference Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="referenceType" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
