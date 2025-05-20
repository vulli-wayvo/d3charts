'use client';

import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import { useStore } from '@/lib/core/client/store';

export function useCOPWorkRequestShiftsStore() {
  return useStore<COPWorkRequestShifts>({
    datasourceId: 'COPWorkRequestShifts',
    page: 'cop-work-request-shifts-page',
    alias: 'cop-work-request-shifts-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
