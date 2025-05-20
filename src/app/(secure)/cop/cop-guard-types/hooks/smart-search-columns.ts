'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPGuardTypes } from '@/lib/common/ds/types/cop/COPGuardTypes';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPGuardTypes>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPGuardTypes>[] = [
      {
        key: 'baseHourlyRate',
        label: 'Base Hourly Rate',
        type: 'Number',
        defaultOperator: 'eq',
      },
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
        key: 'description',
        label: 'Description',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'guardTypeId',
        label: 'Guard Type Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'holidayRateMultiplier',
        label: 'Holiday Rate Multiplier',
        type: 'Number',
        defaultOperator: 'eq',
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
        key: 'name',
        label: 'Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'overtimeMultiplier',
        label: 'Overtime Multiplier',
        type: 'Number',
        defaultOperator: 'eq',
      },
    ];
    return columns;
  }, [roles]);
}
