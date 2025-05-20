'use client';

import Suspended from '@/components/core/common/Suspended';
import Filters from '@/components/core/page/filters';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { Suspense } from 'react';
import useCOPClientsSmartSearchColumns from '../hooks/smart-search-columns';

export function COPClientsFilterBar({
  store,
  table,
  pageId,
  itemId,
}: {
  store: Store<COPClients>;
  table: Table<COPClients>;
  pageId: string;
  itemId: string;
}) {
  const smartSearchColumns = useCOPClientsSmartSearchColumns();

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
