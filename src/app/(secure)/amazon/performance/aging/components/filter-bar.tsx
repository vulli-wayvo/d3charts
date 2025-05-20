/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import Suspended from '@/components/core/common/Suspended';
import ColumnsMenu from '@/components/core/page/columns-menu';
import Filters from '@/components/core/page/filters';
import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { Suspense } from 'react';
import useARAgingSmartSearchColumns from '../hooks/smart-search-columns';

export function ARAgingFilterBar({
  store,
  table,
  pageId,
  itemId,
}: {
  store: Store<ARAging>;
  table: Table<ARAging>;
  pageId: string;
  itemId: string;
}) {
  const smartSearchColumns = useARAgingSmartSearchColumns();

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
        <ColumnsMenu table={table as unknown as Table<object>} variant="ghost" />
      </div>
    </Suspense>
  );
}
