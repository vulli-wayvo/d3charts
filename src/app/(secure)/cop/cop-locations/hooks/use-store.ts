'use client';

import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';
import { useStore } from '@/lib/core/client/store';

export function useCOPLocationsStore() {
  return useStore<COPLocations>({
    datasourceId: 'COPLocations',
    page: 'cop-locations-page',
    alias: 'cop-locations-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
