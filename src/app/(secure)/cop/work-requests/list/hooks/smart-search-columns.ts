'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import {
  WORK_REQUEST_STATUS_OPTIONS,
  WorkDurationOptions,
  type COPWorkRequests,
  GuardTypeOptions,
} from '@/lib/common/ds/types/cop/COPWorkRequests';
import { useMemo } from 'react';
import { keys } from '@/lib/core/common/isEmpty';

export default function useSmartSearchColumns(): Column<COPWorkRequests>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPWorkRequests>[] = [
      {
        key: 'affiliateBillRate',
        label: 'Affiliate Bill Rate',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'affiliateId',
        label: 'Affiliate Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'clientBillRate',
        label: 'Client Bill Rate',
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
        key: 'endDate',
        label: 'End Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'guardTypeId',
        label: 'Guard Type',
        type: 'Select',
        defaultOperator: 'is',
        options: GuardTypeOptions,
        getOptionLabel: (option) => option.label,
        getOptionValue: (option) => option.value,
      },
      {
        key: 'includesHoliday',
        label: 'Includes Holiday',
        type: 'Boolean',
        defaultOperator: 'istrue',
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
        key: 'startDate',
        label: 'Start Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'status',
        label: 'Status',
        type: 'Select',
        defaultOperator: 'is',
        options: keys(WORK_REQUEST_STATUS_OPTIONS).map((key) => ({
          label: WORK_REQUEST_STATUS_OPTIONS[key].label,
          value: key,
        })),
        getOptionLabel: (option) => option.label,
        getOptionValue: (option) => option.value,
      },
      {
        key: 'totalGuardsRequired',
        label: 'Total Guards Required',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'workDuration',
        label: 'Work Duration',
        type: 'Select',
        defaultOperator: 'is',
        options: WorkDurationOptions,
        getOptionLabel: (option) => option.label,
        getOptionValue: (option) => option.value,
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
