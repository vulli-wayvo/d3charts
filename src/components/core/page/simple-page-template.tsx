/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useStoreRowCount } from '@/components/core/hooks/useStoreHooks';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, Table } from '@tanstack/react-table';
import * as React from 'react';
import type { Column } from '../smart-search/types';
import ColumnsMenu from './columns-menu';
import Filters from './filters';
import TablePagination from './pagination';
import DataTable from './table';
import useTable from './useTable';

export default function SimplePageTemplate<T extends object>({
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
}: {
  store: Store<T>;
  headerStartContent?: React.ReactNode;
  headerEndContent?: React.ReactNode;
  hideColumnsMenu?: boolean;
  hideFilters?: boolean;
  hidePagination?: boolean;
  smartSearchColumns: Column<T>[];
  tableColumns: AccessorKeyColumnDef<T>[];
  pageId: string;
  itemId: string;
}) {
  const rowCount = useStoreRowCount(store);

  const table = useTable<T>({
    store,
    tableColumns,
  });

  return (
    <>
      <div className="flex h-full w-full flex-col">
        <div className="my-4 flex shrink-0 items-center gap-4">
          {headerStartContent}
          {!hideFilters && (
            <Filters
              border="full"
              roundedCorners
              store={store}
              table={table}
              columns={smartSearchColumns}
              pageId={pageId}
              itemId={itemId}
            />
          )}
          {!hideColumnsMenu && <ColumnsMenu table={table as unknown as Table<object>} />}
          {headerEndContent}
        </div>
        <div className="relative flex-1 rounded-md border">
          <DataTable table={table} store={store} />
        </div>
        {!hidePagination && (
          <div className="flex shrink-0 items-center justify-end space-x-2 pt-4">
            <div className="flex-1 text-muted-foreground text-sm">{rowCount} row(s)</div>
            <div className="space-x-2">
              <TablePagination table={table} store={store} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
