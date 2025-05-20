/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { PaginationSection } from '@/components/core/page/page-layout-template';
import DataTable from '@/components/core/page/table';
import type { ARAging } from '@/lib/common/ds/types/amazon/ARAging';
import type { Store } from '@/lib/core/common/types/Store';
import type { Row, Table } from '@tanstack/react-table';

export function ARAgingTable({
  store,
  table,
  onRowClick,
}: {
  store: Store<ARAging>;
  table: Table<ARAging>;
  onRowClick?: (row: Row<ARAging>) => void;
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
