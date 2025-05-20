'use client';

import { useFilters } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import { updateStoreFilters } from '@/app/(secure)/amazon/utils';
import { usePreQuery } from '@/components/core/hooks/useStoreHooks';
import useTable from '@/components/core/page/useTable';
import { Card } from '@/components/ui/card';
import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import type { Filters as StoreFiltersType } from '@/lib/core/common/ds/types/filter';
import { useEffect } from 'react';
import useWVPerformanceOverviewDetailsVTableColumns from '../hooks/table-columns';
import { useWVPerformanceOverviewDetailsVStore } from '../hooks/use-store';
import { WVPerformanceOverviewDetailsVFilterBar } from './filter-bar';
import { WVPerformanceOverviewDetailsVTable } from './table';

export default function TableWithSearch() {
  const store = useWVPerformanceOverviewDetailsVStore();
  const filters = useFilters();

  usePreQuery(store, (query) => {
    const filter: StoreFiltersType<WVPerformanceOverviewDetailsV> = query.filter ?? [];
    query.filter = updateStoreFilters(filter, filters);
    return query;
  });

  useEffect(() => {
    if (filters) {
      store.executeQuery();
    }
  }, [store, filters]);

  const tableColumns = useWVPerformanceOverviewDetailsVTableColumns(store);
  const table = useTable<WVPerformanceOverviewDetailsV>({
    store,
    tableColumns,
  });

  return (
    <div className="flex flex-1 flex-col gap-2">
      <WVPerformanceOverviewDetailsVFilterBar
        store={store}
        table={table}
        pageId="wv-performance-overview-details-v-page"
        itemId="wv-performance-overview-details-v"
      />
      <Card className="flex-1 overflow-hidden p-0">
        <WVPerformanceOverviewDetailsVTable store={store} table={table} />
      </Card>
    </div>
  );
}
