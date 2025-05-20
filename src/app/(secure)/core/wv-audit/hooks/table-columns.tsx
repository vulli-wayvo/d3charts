'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { Audit } from '@/lib/common/ds/types/core/Audit';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useWVAuditTableColumns(store: Store<Audit>): AccessorKeyColumnDef<Audit>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<Audit>[] = [
      {
        accessorKey: 'attributeCode',
        meta: {
          label: 'Attribute Code',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="attributeCode" title="Attribute Code" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="attributeCode" {...props} />,
      },
      {
        accessorKey: 'auditId',
        meta: {
          label: 'Audit Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="auditId" title="Audit Id" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="auditId" {...props} />,
      },
      {
        accessorKey: 'datasourceId',
        meta: {
          label: 'Datasource Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="datasourceId" title="Datasource Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="datasourceId" {...props} />,
      },
      {
        accessorKey: 'newClobValue',
        meta: {
          label: 'New Clob Value',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="newClobValue" title="New Clob Value" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="newClobValue" {...props} />,
      },
      {
        accessorKey: 'newDatetimeValue',
        meta: {
          label: 'New Datetime Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Date"
              store={store}
              accessorKey="newDatetimeValue"
              title="New Datetime Value"
            />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="newDatetimeValue" {...props} />,
      },
      {
        accessorKey: 'newDoubleValue',
        meta: {
          label: 'New Double Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="newDoubleValue" title="New Double Value" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="newDoubleValue" {...props} />,
      },
      {
        accessorKey: 'newStringValue',
        meta: {
          label: 'New String Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="newStringValue" title="New String Value" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="newStringValue" {...props} />,
      },
      {
        accessorKey: 'oldClobValue',
        meta: {
          label: 'Old Clob Value',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="oldClobValue" title="Old Clob Value" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="oldClobValue" {...props} />,
      },
      {
        accessorKey: 'oldDatetimeValue',
        meta: {
          label: 'Old Datetime Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Date"
              store={store}
              accessorKey="oldDatetimeValue"
              title="Old Datetime Value"
            />
          );
        },
        cell: (props) => <TableCell type="Date" attributeCode="oldDatetimeValue" {...props} />,
      },
      {
        accessorKey: 'oldDoubleValue',
        meta: {
          label: 'Old Double Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Number" store={store} accessorKey="oldDoubleValue" title="Old Double Value" />
          );
        },
        cell: (props) => <TableCell type="Number" attributeCode="oldDoubleValue" {...props} />,
      },
      {
        accessorKey: 'oldStringValue',
        meta: {
          label: 'Old String Value',
        },
        size: 200,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="oldStringValue" title="Old String Value" />
          );
        },
        cell: (props) => <TableCell type="Text" attributeCode="oldStringValue" {...props} />,
      },
      {
        accessorKey: 'pkValue',
        meta: {
          label: 'Pk Value',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="pkValue" title="Pk Value" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="pkValue" {...props} />,
      },
      {
        accessorKey: 'valueType',
        meta: {
          label: 'Value Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="valueType" title="Value Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="valueType" {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
