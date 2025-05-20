'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import { useMemo } from 'react';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';

export default function useSmartSearchColumns(): Column<COPMetroOneUserDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPMetroOneUserDetailsV>[] = [
      // {
      //   key: 'fullName',
      //   label: 'Full Name',
      //   type: 'Text',
      //   defaultOperator: 'is',
      // },
      {
        key: 'creationDate',
        label: 'Creation Date',
        type: 'Date',
        defaultOperator: 'on',
      },
      {
        key: 'email',
        label: 'Email',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'firstName',
        label: 'First Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'lastName',
        label: 'Last Name',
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
        key: 'region',
        label: 'Region',
        type: 'Text',
        defaultOperator: 'is',
      },
      /* Ignored column roles of type ARRAY! */
    ];
    return columns;
  }, [roles]);
}
