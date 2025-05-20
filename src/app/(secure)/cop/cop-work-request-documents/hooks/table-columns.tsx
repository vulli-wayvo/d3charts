'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import type { COPWorkRequestDocuments } from '@/lib/common/ds/types/cop/COPWorkRequestDocuments';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

export default function useCOPWorkRequestDocumentsTableColumns(
  store: Store<COPWorkRequestDocuments>,
): AccessorKeyColumnDef<COPWorkRequestDocuments>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPWorkRequestDocuments>[] = [
      {
        accessorKey: 'documentId',
        meta: {
          label: 'Document Id',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="documentId" title="Document Id" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="documentId" {...props} />,
      },
      {
        accessorKey: 'documentType',
        meta: {
          label: 'Document Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="documentType" title="Document Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="documentType" {...props} />,
      },
      {
        accessorKey: 'fileName',
        meta: {
          label: 'File Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="fileName" title="File Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="fileName" {...props} />,
      },
      {
        accessorKey: 'filePath',
        meta: {
          label: 'File Path',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="filePath" title="File Path" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="filePath" {...props} />,
      },
      {
        accessorKey: 'fileSize',
        meta: {
          label: 'File Size',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Number" store={store} accessorKey="fileSize" title="File Size" />;
        },
        cell: (props) => <TableCell type="Number" attributeCode="fileSize" {...props} />,
      },
      {
        accessorKey: 'fileType',
        meta: {
          label: 'File Type',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="fileType" title="File Type" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="fileType" {...props} />,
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
