'use client';

import Suspended from '@/components/core/common/Suspended';
import Filters from '@/components/core/page/filters';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { Suspense } from 'react';
import useCOPUsersSmartSearchColumns from '../hooks/smart-search-columns';

export function COPUsersFilterBar({
  store,
  table,
  pageId,
  itemId,
}: {
  store: Store<COPMetroOneUserDetailsV>;
  table: Table<COPMetroOneUserDetailsV>;
  pageId: string;
  itemId: string;
}) {
  const smartSearchColumns = useCOPUsersSmartSearchColumns();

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
