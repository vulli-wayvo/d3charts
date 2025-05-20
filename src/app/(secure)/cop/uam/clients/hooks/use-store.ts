'use client';

import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import { useStore } from '@/lib/core/client/store';

export function useCOPClientsStore() {
  return useStore<COPClients>({
    datasourceId: 'COPClients',
    page: 'cop-clients-page',
    alias: 'cop-clients-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
