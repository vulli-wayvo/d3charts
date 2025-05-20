'use client';

import type { Column } from '@/components/core/smart-search/types';
import { useClientSession } from '@/components/core/session-context';
import { useMemo } from 'react';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';

export default function useSmartSearchColumns(): Column<COPAffiliateDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: Column<COPAffiliateDetailsV>[] = [
      {
        key: 'accountStatus',
        label: 'Account Status',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'affiliateId',
        label: 'Affiliate Id',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'affiliateName',
        label: 'Affiliate Name',
        type: 'Text',
        defaultOperator: 'is',
      },
      {
        key: 'bidAcceptanceRate',
        label: 'Bid Acceptance Rate',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'createdBy',
        label: 'Created By',
        type: 'Number',
        defaultOperator: 'eq',
      },
      // {
      //   key: 'createdAt',
      //   label: 'Creation Date',
      //   type: 'Date',
      //   defaultOperator: 'on',
      // },
      {
        key: 'docusignId',
        label: 'Docusign Id',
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
        key: 'netTerms',
        label: 'Net Terms',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'successfulWorkRequestsBid',
        label: 'Successful Work Requests Bid',
        type: 'Number',
        defaultOperator: 'eq',
      },
      {
        key: 'totalWorkRequestsBid',
        label: 'Total Work Requests Bid',
        type: 'Number',
        defaultOperator: 'eq',
      },
    ];
    return columns;
  }, [roles]);
}
