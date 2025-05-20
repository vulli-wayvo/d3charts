'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<Roles>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<Roles>[] = [
      {
        key: 'createdAt',
        label: 'Created At',
        type: 'Date',
        defaultOperator: 'on',
        showTime: true,
      },
      {
        key: 'createdBy',
        label: 'Created By',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'description',
        label: 'Description',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'endDate',
        label: 'End Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'roleCode',
        label: 'Role Code',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'roleName',
        label: 'Role Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'startDate',
        label: 'Start Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'updatedAt',
        label: 'Updated At',
        type: 'Date',
        defaultOperator: 'on',
        showTime: true,
      },
      {
        key: 'updatedBy',
        label: 'Updated By',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
