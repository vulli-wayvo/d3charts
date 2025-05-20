/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useRowIds, useStoreRowCount } from '@/components/core/hooks/useStoreHooks';
import type { StringKeyof } from '@/lib/core/common/ds/types/filter';
import type { Store } from '@/lib/core/common/types/Store';
import {
  type AccessorKeyColumnDef,
  type ColumnFiltersState,
  type ColumnSizingState,
  type RowSelectionState,
  type SortingState,
  type Table,
  type Updater,
  type VisibilityState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { proxy } from 'valtio';

type Props<T extends object> = {
  store: Store<T>;
  tableColumns: AccessorKeyColumnDef<T>[];
  defaultVisibleColumnOrder?: StringKeyof<T>[];
};

export default function useTable<T extends object>({
  store,
  tableColumns,
  defaultVisibleColumnOrder,
}: Props<T>): Table<T> {
  const updateProxy = useRef(proxy({ count: 0 }));
  const resizeProxy = useRef(proxy({ count: 0 }));
  const rowIds = useRowIds<T>(store);
  const rows = useMemo(
    () =>
      rowIds.map((id) => ({
        id,
      })) as T[],
    [rowIds],
  );
  const rowCount = useStoreRowCount<T>(store);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(() => {
    return tableColumns.reduce((acc, column) => {
      acc[column.accessorKey as string] = column.size ?? 200;
      return acc;
    }, {} as ColumnSizingState);
  });
  const onColumnSizingChange = useCallback((updater: Updater<ColumnSizingState>) => {
    setColumnSizing(updater);
    resizeProxy.current.count++;
  }, []);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() => {
    return defaultVisibleColumnOrder
      ? tableColumns
          .map((column) => column.accessorKey as string)
          .filter(Boolean)
          .reduce((acc, column) => {
            acc[column] = defaultVisibleColumnOrder.includes(column as StringKeyof<T>);
            return acc;
          }, {} as VisibilityState)
      : {};
  });
  const [rowSelection, setRowSelectionInternal] = useState<RowSelectionState>({});
  const setRowSelection = useCallback(
    (updater: Updater<RowSelectionState>) => {
      setRowSelectionInternal((old) => {
        const newRowSelection = typeof updater === 'function' ? updater(old) : updater;
        const id = Object.keys(newRowSelection)[0];
        if (id) {
          store?.setCurrentRowId(id);
        }
        return newRowSelection;
      });
    },
    [store],
  );
  const [columnOrder, setColumnOrder] = useState<string[]>(
    () =>
      defaultVisibleColumnOrder ??
      tableColumns
        .filter((c) => {
          // @ts-expect-error isCurrentRowIndicator is a custom meta property
          return !c.meta?.isCurrentRowIndicator;
        })
        .map((column) => column.accessorKey as string)
        .filter(Boolean),
  );
  const onColumnOrderChange = useCallback((updater: Updater<string[]>) => {
    setColumnOrder(updater);
    resizeProxy.current.count++;
  }, []);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: store?.limit ?? 20,
  });

  useEffect(() => {
    if (store) {
      store.limit = pagination.pageSize;
    }
  }, [store, pagination.pageSize]);

  const table = useReactTable<T>({
    defaultColumn: {
      size: 200,
      minSize: 8,
      maxSize: 1800,
    },
    data: rows,
    columns: tableColumns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => (row as { id: string }).id,
    enableMultiRowSelection: false,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      columnOrder,
      pagination,
      columnSizing,
    },
    columnResizeMode: 'onChange',
    onColumnOrderChange: onColumnOrderChange,
    enableExpanding: true,
    rowCount: typeof rowCount === 'number' ? rowCount : undefined,
    pageCount: typeof rowCount === 'number' ? Math.ceil(rowCount / pagination.pageSize) : undefined,
    onPaginationChange: setPagination,
    manualPagination: true,
    onColumnSizingChange,
    meta: {
      store,
      tableColumns,
      defaultVisibleColumnOrder,
      updateProxy: updateProxy.current,
      resizeProxy: resizeProxy.current,
    },
  });

  return table;
}
