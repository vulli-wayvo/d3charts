/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useFilters } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import { usePreQuery } from '@/components/core/hooks/useStoreHooks';
import useTable from '@/components/core/page/useTable';
import { Card } from '@/components/ui/card';
import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import type { Filters as StoreFiltersType } from '@/lib/core/common/ds/types/filter';
import { useEffect } from 'react';
import { updateStoreFilters } from '@/app/(secure)/amazon/utils';
import useARAgingTableColumns from '../hooks/table-columns';
import { useARAgingStore } from '../hooks/use-store';
import { ARAgingFilterBar } from './filter-bar';
import { ARAgingTable } from './table';

export default function TableWithSearch() {
  const store = useARAgingStore();
  const filters = useFilters();

  usePreQuery(store, (query) => {
    const filter: StoreFiltersType<ARAging> = query.filter ?? [];
    query.filter = updateStoreFilters(filter, filters);
    return query;
  });

  useEffect(() => {
    if (filters) {
      store.executeQuery();
    }
  }, [store, filters]);

  const tableColumns = useARAgingTableColumns(store);
  const table = useTable<ARAging>({
    store,
    tableColumns,
  });

  return (
    <div className="flex flex-1 flex-col gap-2">
      <ARAgingFilterBar
        store={store}
        table={table}
        pageId="wv-performance-overview-details-v-page"
        itemId="wv-performance-overview-details-v"
      />
      <Card className="flex-1 overflow-hidden p-0">
        <ARAgingTable store={store} table={table} />
      </Card>
    </div>
  );
}
