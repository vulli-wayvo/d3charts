'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { WVPerformanceOverviewDetailsV } from '@/lib/common/ds/types/amazon/WVPerformanceOverviewDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function WVPerformanceOverviewDetailsVTable({
  store,
  table,
  onRowClick,
}: {
  store: Store<WVPerformanceOverviewDetailsV>;
  table: Table<WVPerformanceOverviewDetailsV>;
  onRowClick?: (row: Row<WVPerformanceOverviewDetailsV>) => void;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative flex-1">
        <DataTable table={table} store={store} onRowClick={onRowClick} />
      </div>
      <PaginationSection table={table} store={store} />
    </div>
  );
}
