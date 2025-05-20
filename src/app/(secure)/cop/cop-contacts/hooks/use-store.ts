'use client';

import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import { useStore } from '@/lib/core/client/store';

export function useCOPContactsStore() {
  return useStore<COPContacts>({
    datasourceId: 'COPContacts',
    page: 'cop-contacts-page',
    alias: 'cop-contacts-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
}
