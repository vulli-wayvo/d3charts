/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import { useStore } from '@/lib/core/client/store';

export function useARAgingStore() {
  return useStore<ARAging>({
    datasourceId: 'ARAging',
    page: 'ar-aging-page',
    alias: 'ar-aging-all',
    limit: 20,
    includeCount: true,
    ignorePKDuplicate: true,
    autoQuery: false,
    // onInitialized: async (store) => {
    //   // if the autoQuery is false, we need to set the loading to false manually if the
    //   // store is not programmatically loading any data
    //   // otherwise, the table will show loading state even until the first query is fired
    //   store.setIsLoading(false);
    // },
  });
}
