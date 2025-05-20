'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function COPUsersTable({
  store,
  table,
  onRowClick,
}: {
  store: Store<COPMetroOneUserDetailsV>;
  table: Table<COPMetroOneUserDetailsV>;
  onRowClick?: (row: Row<COPMetroOneUserDetailsV>) => void;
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
