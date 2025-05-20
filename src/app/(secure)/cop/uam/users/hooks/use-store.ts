'use client';

import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';
import type { COPUsers } from '@/lib/common/ds/types/cop/COPUsers';
import { useStore } from '@/lib/core/client/store';

export function useCOPUsersStore() {
  return useStore<COPUsers>({
    datasourceId: 'COPUsers',
    page: 'cop-users-page',
    alias: 'cop-users-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}

export function useCOPUserDetailsViewStore() {
  return useStore<COPMetroOneUserDetailsV>({
    datasourceId: 'COPMetroOneUserDetailsV',
    page: 'cop-user-details-page',
    alias: 'cop-user-details-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
