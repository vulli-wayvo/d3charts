/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useIsStoreBusy, useStoreRowCount } from '@/components/core/hooks/useStoreHooks';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, Table } from '@tanstack/react-table';
import { Suspense, type ReactNode } from 'react';
import Suspended from '../common/Suspended';
import type { Column } from '../smart-search/types';
import ColumnsMenu from './columns-menu';
import Filters from './filters';
import DataTable from './table';
import useTable from './useTable';
import DataTablePagination from './data-table-pagination';
import { WaveDots } from '../common/WaveDots';

type Props<T extends object> = {
  store: Store<T>;
  headerStartContent?: ReactNode;
  headerEndContent?: ReactNode;
  hideColumnsMenu?: boolean;
  hideFilters?: boolean;
  hidePagination?: boolean;
  smartSearchColumns: Column<T>[];
  tableColumns: AccessorKeyColumnDef<T>[];
  pageId: string;
  itemId: string;
  onRowClick?: () => void;
  variant?: 'default' | 'compact' | 'roomy';
  emptyStateTitle?: string;
  emptyStateSubtitle?: string;
};

export default function TableLayoutTemplate<T extends object>({
  store,
  headerStartContent,
  headerEndContent,
  hideColumnsMenu = false,
  hideFilters = false,
  hidePagination = false,
  smartSearchColumns,
  tableColumns,
  pageId,
  itemId,
  onRowClick,
  variant = 'roomy',
  emptyStateTitle = 'No data found',
  emptyStateSubtitle = 'Use the filters above to search',
}: Props<T>) {
  const table = useTable<T>({
    store,
    tableColumns,
  });

  const rowCount = useStoreRowCount(store);
  const isStoreBusy = useIsStoreBusy(store);

  return (
    <div className="flex h-full flex-col">
      {/* Filter Section */}
      <div className="flex shrink-0 items-center py-4">
        {headerStartContent}
        {!hideFilters && (
          <Suspense fallback={<Suspended name="Filters" />}>
            <Filters
              border="none"
              store={store}
              table={table}
              columns={smartSearchColumns}
              pageId={pageId}
              itemId={itemId}
            />
          </Suspense>
        )}
        {!hideColumnsMenu && <ColumnsMenu table={table as unknown as Table<object>} variant="ghost" />}
        {headerEndContent}
      </div>

      {/* Main Section */}
      <Suspense fallback={<Suspended name="MainSection" />}>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="relative flex-1">
            <DataTable
              table={table}
              onRowClick={onRowClick}
              store={store}
              variant={variant}
              emptyStateTitle={emptyStateTitle}
              emptyStateSubtitle={emptyStateSubtitle}
            />
          </div>
          {!hidePagination && (
            <div className="flex shrink-0 items-center justify-end space-x-2 p-2">
              {isStoreBusy ? (
                <div className="flex-1">
                  <WaveDots active />
                </div>
              ) : (
                rowCount != null && <div className="flex-1 text-muted-foreground text-sm">{rowCount} row(s)</div>
              )}
              <div className="space-x-2">
                <DataTablePagination table={table} store={store} />
              </div>
            </div>
          )}
        </div>
      </Suspense>
    </div>
  );
}
