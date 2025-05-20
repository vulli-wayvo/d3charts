'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function COPAffiliatesTable({
  store,
  table,
  onRowClick,
}: {
  store: Store<COPAffiliateDetailsV>;
  table: Table<COPAffiliateDetailsV>;
  onRowClick?: (row: Row<COPAffiliateDetailsV>) => void;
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
