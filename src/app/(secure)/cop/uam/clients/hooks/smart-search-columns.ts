'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPClients>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPClients>[] = [
      {
        key: 'accountStatus',
        label: 'Status',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'clientName',
        label: 'Client Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'creationDate',
        label: 'Creation Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'deactivationDate',
        label: 'Deactivation Date',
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
        key: 'reactivationDate',
        label: 'Reactivation Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'ukgCustomerNumber',
        label: 'UKG Customer Number',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'ukgName',
        label: 'UKG Name',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
