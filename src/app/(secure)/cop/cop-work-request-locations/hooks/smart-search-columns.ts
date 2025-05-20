'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPWorkRequestLocations } from '@/lib/common/ds/types/cop/COPWorkRequestLocations';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPWorkRequestLocations>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPWorkRequestLocations>[] = [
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
        key: 'locationId',
        label: 'Location Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'workRequestId',
        label: 'Work Request Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'workRequestLocationId',
        label: 'Work Request Location Id',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
