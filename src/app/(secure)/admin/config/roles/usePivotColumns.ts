'use client';

import type { PivotColumn } from '@/components/core/pivot/PivotTypes';
import { useClientSession } from '@/components/core/session-context';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import { useMemo } from 'react';

export default function usePivotColumns(): PivotColumn<keyof Roles>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize pivot columns based on roles etc.
    const columns: PivotColumn<keyof Roles>[] = [
      {
        key: 'createdAt',
        label: 'Created At',
        dataType: 'Date',
      },
      {
        key: 'createdBy',
        label: 'Created By',
        dataType: 'Text',
      },
      {
        key: 'description',
        label: 'Description',
        dataType: 'Text',
      },
      {
        key: 'endDate',
        label: 'End Date',
        dataType: 'Date',
      },
      {
        key: 'roleCode',
        label: 'Role Code',
        dataType: 'Text',
      },
      {
        key: 'roleName',
        label: 'Role Name',
        dataType: 'Text',
      },
      {
        key: 'startDate',
        label: 'Start Date',
        dataType: 'Date',
      },
      {
        key: 'updatedAt',
        label: 'Updated At',
        dataType: 'Date',
      },
      {
        key: 'updatedBy',
        label: 'Updated By',
        dataType: 'Text',
      },
    ];
    return columns;
  }, [roles]);
}
