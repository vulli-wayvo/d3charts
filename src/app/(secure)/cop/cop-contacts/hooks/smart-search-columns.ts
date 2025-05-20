'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import { useMemo } from 'react';

export default function useSmartSearchColumns(): Column<COPContacts>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPContacts>[] = [
      {
        key: 'accountStatus',
        label: 'Account Status',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'contactId',
        label: 'Contact Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'contactType',
        label: 'Contact Type',
        type: 'Text',
        defaultOperator: 'is',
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
        key: 'isPrimaryContact',
        label: 'Is Primary Contact',
        type: 'Boolean',
        defaultOperator: 'istrue',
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
        key: 'lastUpdatedBy',
        label: 'Last Updated By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'phoneNumber',
        label: 'Phone Number',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'referenceId',
        label: 'Reference Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'referenceType',
        label: 'Reference Type',
        type: 'Text',
        defaultOperator: 'is',
      },
    ];
    return columns;
  }, [roles]);
}
