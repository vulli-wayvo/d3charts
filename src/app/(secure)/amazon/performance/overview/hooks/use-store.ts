'use client';

import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import { useStore } from '@/lib/core/client/store';

export function useWVPerformanceOverviewDetailsVStore() {
  return useStore<WVPerformanceOverviewDetailsV>({
    datasourceId: 'WVPerformanceOverviewDetailsV',
    page: 'wv-performance-overview-details-v-page',
    alias: 'wv-performance-overview-details-v-all',
    limit: 20,
    includeCount: true,
    autoQuery: false,
    ignorePKDuplicate: true,
  });
}
