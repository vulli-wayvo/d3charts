'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPWorkRequestDocuments } from '@/lib/common/ds/types/cop/COPWorkRequestDocuments';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPWorkRequestDocuments>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPWorkRequestDocuments>[] = [
      {
        key: 'createdBy',
        label: 'Created By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'creationDate',
        label: 'Creation Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'documentId',
        label: 'Document Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'documentType',
        label: 'Document Type',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'fileName',
        label: 'File Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'filePath',
        label: 'File Path',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'fileSize',
        label: 'File Size',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'fileType',
        label: 'File Type',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'lastUpdateDate',
        label: 'Last Update Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'lastUpdatedBy',
        label: 'Last Updated By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'workRequestId',
        label: 'Work Request Id',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
