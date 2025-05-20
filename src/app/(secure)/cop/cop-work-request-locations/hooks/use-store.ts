'use client';

import type { COPWorkRequestLocations } from '@/lib/common/ds/types/cop/COPWorkRequestLocations';
import { useStore } from '@/lib/core/client/store';

export function useCOPWorkRequestLocationsStore() {
  return useStore<COPWorkRequestLocations>({
    datasourceId: 'COPWorkRequestLocations',
    page: 'cop-work-request-locations-page',
    alias: 'cop-work-request-locations-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
