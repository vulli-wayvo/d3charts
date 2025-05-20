'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<WVPerformanceOverviewDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<WVPerformanceOverviewDetailsV>[] = [
      {
        key: 'billedOt',
        label: 'Billed Ot',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'counterHours',
        label: 'Counter Hours',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'darkHours',
        label: 'Dark Hours',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'workedOt',
        label: 'Worked Ot',
        type: 'Number',
        defaultOperator: 'eq',
      },
    ];
    return columns;
  }, [roles]);
}
