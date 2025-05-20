/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<ARAging>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<ARAging>[] = [
      {
        key: 'tranId',
        label: 'Tran Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'periodName',
        label: 'Period Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'status',
        label: 'Status',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'noOfDays',
        label: 'No Of Days',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'startDate',
        label: 'Start Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'tranDate',
        label: 'Tran Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'counterDate',
        label: 'Due Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'endDate',
        label: 'End Date',
        type: 'Date',
        defaultOperator: 'on',
      },
    ];
    return columns;
  }, [roles]);
}
