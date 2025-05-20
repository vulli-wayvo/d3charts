'use client';

import type { WVSpendDetailsVw } from '@/lib/common/ds/types/amazon/WVSpendDetailsVw';
import { useStore } from '@/lib/core/client/store';

export function useWVSpendDetailsVwStore() {
  return useStore<WVSpendDetailsVw>({
    datasourceId: 'WVSpendDetailsVw',
    page: 'wv-spend-details-vw-page',
    alias: 'wv-spend-details-vw-all',
    limit: 20,
    includeCount: true,
    autoQuery: false,
    ignorePKDuplicate: true,
  });
}
