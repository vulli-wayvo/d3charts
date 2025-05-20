'use client';

import type { COPAffiliates } from '@/lib/common/ds/types/cop/COPAffiliates';
import { useStore } from '@/lib/core/client/store';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
export function useCOPAffiliatesStore() {
  return useStore<COPAffiliates>({
    datasourceId: 'COPAffiliates',
    page: 'cop-affiliates-page',
    alias: 'cop-affiliates-single',
    limit: 1,
    includeCount: false,
    autoQuery: false,
  });
}

export function useCOPAffiliateDetailsViewStore() {
  return useStore<COPAffiliateDetailsV>({
    datasourceId: 'COPAffiliateDetailsV',
    page: 'cop-affiliates-page',
    alias: 'cop-affiliate-details-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
