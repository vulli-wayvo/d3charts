'use client';

import Suspended from '@/components/core/common/Suspended';
import Filters from '@/components/core/page/filters';
import type { WVSpendDetailsVw } from '@/lib/common/ds/types/amazon/WVSpendDetailsVw';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { Suspense } from 'react';
import useWVSpendDetailsVwSmartSearchColumns from '../hooks/smart-search-columns';

export function WVSpendDetailsVwFilterBar({
  store,
  table,
  pageId,
  itemId,
}: {
  store: Store<WVSpendDetailsVw>;
  table: Table<WVSpendDetailsVw>;
  pageId: string;
  itemId: string;
}) {
  const smartSearchColumns = useWVSpendDetailsVwSmartSearchColumns();

  return (
    <Suspense fallback={<Suspended name="Filters" />}>
      <div className="flex shrink-0 items-center gap-2">
        <Filters
          border="full"
          columns={smartSearchColumns}
          itemId={itemId}
          pageId={pageId}
          roundedCorners
          store={store}
          table={table}
        />
      </div>
    </Suspense>
  );
}
