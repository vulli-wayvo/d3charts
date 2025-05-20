'use client';

import type { COPGuardTypes } from '@/lib/common/ds/types/cop/COPGuardTypes';
import { useStore } from '@/lib/core/client/store';

export function useCOPGuardTypesStore() {
  return useStore<COPGuardTypes>({
    datasourceId: 'COPGuardTypes',
    page: 'cop-guard-types-page',
    alias: 'cop-guard-types-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
