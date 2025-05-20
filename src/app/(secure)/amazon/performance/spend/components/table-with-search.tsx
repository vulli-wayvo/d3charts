'use client';
import useTable from '@/components/core/page/useTable';
import type { WVSpendDetailsVw } from '@/lib/common/ds/types/amazon/WVSpendDetailsVw';
import { WVSpendDetailsVwFilterBar } from './filter-bar';
import { WVSpendDetailsVwTable } from './table';
import useWVSpendDetailsVwTableColumns from '../hooks/table-columns';
import { useWVSpendDetailsVwStore } from '../hooks/use-store';
import { Card } from '@/components/ui/card';
import { useEffect } from 'react';
import { useFilters } from '../../../dashboard/performance/components/context';
import { usePreQuery } from '@/components/core/hooks/useStoreHooks';
import type { Filters } from '@/lib/core/common/ds/types/filter';

export default function WVSpendDetailsVwTableWithSearch() {
  const store = useWVSpendDetailsVwStore();
  const tableColumns = useWVSpendDetailsVwTableColumns(store);
  const table = useTable<WVSpendDetailsVw>({
    store,
    tableColumns,
  });
  const filters = useFilters();

  usePreQuery(store, (query) => {
    const filter: Filters<WVSpendDetailsVw> = query.filter ?? [];
    if (filters.fromDate && filters.toDate) {
      filter.push({
        counterDate: { onorafter: filters.fromDate },
      });
      filter.push({
        counterDate: { onorbefore: filters.toDate },
      });
    }
    if (filters.state) {
      filter.push({
        state: { is: filters.state },
      });
    }
    if (filters.region) {
      filter.push({
        region: { is: filters.region },
      });
    }
    if (filters.site) {
      filter.push({
        siteName: { is: filters.site },
      });
    }
    query.filter = filter;
    return query;
  });

  useEffect(() => {
    if (filters) {
      store.executeQuery({ force: true });
    }
  }, [store, filters]);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <WVSpendDetailsVwFilterBar
        store={store}
        table={table}
        pageId="wv-spend-details-vw-page"
        itemId="wv-spend-details-vw"
      />
      <Card className="flex-1 overflow-hidden p-0">
        <WVSpendDetailsVwTable store={store} table={table} />
      </Card>
    </div>
  );
}
