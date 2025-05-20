'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function COPClientsTable({
  store,
  table,
  onRowClick,
}: {
  store: Store<COPClients>;
  table: Table<COPClients>;
  onRowClick?: (row: Row<COPClients>) => void;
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
