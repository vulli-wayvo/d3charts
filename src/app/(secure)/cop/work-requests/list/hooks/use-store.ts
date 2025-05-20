'use client';

import type { COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';
import { useStore } from '@/lib/core/client/store';

export function useCOPWorkRequestsListStore() {
  return useStore<COPWorkRequests>({
    datasourceId: 'COPWorkRequests',
    page: 'cop-work-requests-page',
    alias: 'cop-work-requests-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
