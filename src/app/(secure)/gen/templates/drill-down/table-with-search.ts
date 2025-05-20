import type { State } from '../../types';

export default ({ dsName }: State) => {
  return `/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useFilters } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import { usePreQuery } from '@/components/core/hooks/useStoreHooks';
import useTable from '@/components/core/page/useTable';
import { Card } from '@/components/ui/card';
import type { ${dsName} } from '@/lib/common/ds/types/amazon/${dsName}';
import type { Filters as StoreFiltersType } from '@/lib/core/common/ds/types/filter';
import { useEffect } from 'react';
import { updateStoreFilters } from '@/app/(secure)/amazon/utils';
import use${dsName}TableColumns from '../hooks/table-columns';
import { use${dsName}Store } from '../hooks/use-store';
import { ${dsName}FilterBar } from './filter-bar';
import { ${dsName}Table } from './table';

export default function TableWithSearch() {
  const store = use${dsName}Store();
  const filters = useFilters();

  usePreQuery(store, (query) => {
    const filter: StoreFiltersType<${dsName}> = query.filter ?? [];
    query.filter = updateStoreFilters(filter, filters);
    return query;
  });

  useEffect(() => {
    if (filters) {
      store.executeQuery();
    }
  }, [store, filters]);

  const tableColumns = use${dsName}TableColumns(store);
  const table = useTable<${dsName}>({
    store,
    tableColumns,
  });

  return (
    <div className="flex flex-1 flex-col gap-2">
      <${dsName}FilterBar
        store={store}
        table={table}
        pageId="wv-performance-overview-details-v-page"
        itemId="wv-performance-overview-details-v"
      />
      <Card className="flex-1 overflow-hidden p-0">
        <${dsName}Table store={store} table={table} />
      </Card>
    </div>
  );
}`;
};
