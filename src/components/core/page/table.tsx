/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { flexRender, type Row, type Table as TableType } from '@tanstack/react-table';
import { GripVerticalIcon } from 'lucide-react';
import * as React from 'react';
import { memo, useEffect, useState } from 'react';
import { subscribe } from 'valtio';
import useAutoSizer from '@/components/core/hooks/useAutoSizer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Store } from '@/lib/core/common/types/Store';
import { cn } from '@/lib/utils';
import EmptyState from '../common/EmptyState';
import { WaveDots } from '../common/WaveDots';
import { useCurrentRowId, useIsStoreLoading, useRowIds, useStoreError } from '../hooks/useStoreHooks';
import { RowIdProvider, StoreProvider } from './RowIdProvider';
import ErrorCard from '../common/error';

type Props<T extends object> = {
  table: TableType<T>;
  onRowClick?: (row: Row<T>) => void;
  variant?: 'default' | 'compact' | 'roomy';
  store: Store<T>;
  loadingRows?: number;
  emptyStateTitle?: string;
  emptyStateSubtitle?: string;
};

function DataTable<T extends object>({
  loadingRows = 20,
  table,
  onRowClick,
  store,
  variant = 'default',
  emptyStateTitle = 'No data found!',
  emptyStateSubtitle = 'Use the smart search to fetch the data',
}: Props<T>) {
  const { width, height, Container } = useAutoSizer();
  const isStoreLoading = useIsStoreLoading(store);
  const error = useStoreError(store);
  const currentRowId = useCurrentRowId(store);
  // rerender when the row ids change
  const _rowIds = useRowIds(store);
  const [_, forceUpdate] = useState(0);

  const updateProxy = (table.options.meta as { updateProxy: { count: number } }).updateProxy;
  const resizeProxy = (table.options.meta as { resizeProxy: { count: number } }).resizeProxy;
  useEffect(() => {
    subscribe(updateProxy, () => {
      forceUpdate((prev) => prev + 1);
    });
    subscribe(resizeProxy, () => {
      forceUpdate((prev) => prev + 1);
    });
  }, [updateProxy, resizeProxy]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: must recompute when columnOrder, columnSizingInfo or columnSizing changes
  const columnSizeVars = React.useMemo(() => {
    const headers = table.getFlatHeaders();
    const colSizes: { [key: string]: string } = {};
    const totalSize = table.getTotalSize();
    colSizes['--table-width'] = `${Math.max(totalSize, width)}px`;
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i];
      let headerSize = header.getSize();
      let colSize = header.column.getSize();
      if (i === headers.length - 1 && totalSize < width) {
        headerSize = width - totalSize + headerSize;
        colSize = width - totalSize + colSize;
      }
      colSizes[`--header-${header.id}-size`] = `${headerSize}px`;
      colSizes[`--col-${header.column.id}-size`] = `${colSize}px`;
    }
    return colSizes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.getState().columnSizingInfo, table.getState().columnSizing, width, table.getState().columnOrder]);

  return (
    <StoreProvider store={store}>
      <Container className="absolute inset-0 h-full w-full flex-1">
        <ScrollArea className="h-full" style={{ width: width, height: height }}>
          <Table style={columnSizeVars} className="w-[var(--table-width)]">
            <TableHeader className="sticky top-0 z-50 border-separate border-spacing-0 shadow-[inset_0_0_0,_inset_0_-2px_0] shadow-neutral-400">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className={cn({
                    'h-8': variant === 'compact',
                    'h-12': variant === 'roomy',
                    'h-10': variant === 'default',
                  })}
                >
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        className={cn('group/header relative select-none p-0')}
                        style={{ width: `var(--col-${header.column.id}-size)` }}
                      >
                        {/* @ts-expect-error isCurrentRowIndicator is not defined in the columnDef meta */}
                        {header.isPlaceholder || header.column.columnDef.meta?.isCurrentRowIndicator
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                        {/* @ts-expect-error isCurrentRowIndicator is not defined in the columnDef meta */}
                        {header.isPlaceholder || header.column.columnDef.meta?.isCurrentRowIndicator ? null : (
                          <div
                            {...{
                              onDoubleClick: () => header.column.resetSize(),
                              onMouseDown: header.getResizeHandler(),
                              onTouchStart: header.getResizeHandler(),
                              className: cn(
                                `flex items-center justify-center absolute right-0 top-0 h-full w-2 mr-2 cursor-col-resize overflow-visible`,
                                header.column.getIsResizing()
                                  ? 'opacity-100'
                                  : 'opacity-0 group-hover/header:opacity-100',
                              ),
                            }}
                          >
                            <Separator orientation="vertical" className="absolute right-1 h-full bg-neutral-400" />
                            <div className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border">
                              <GripVerticalIcon className="size-2.5" />
                            </div>
                          </div>
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isStoreLoading && loadingRows > 0 ? (
                [...Array(loadingRows)].map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: i is ok here
                  <TableRow key={i}>
                    {table.getAllColumns().map((column) => (
                      <TableCell
                        key={column.id}
                        style={{ width: `var(--col-${column.id}-size)` }}
                        className={cn('p-2', {
                          'h-6': variant === 'compact',
                          'h-12': variant === 'roomy',
                          'h-9': variant === 'default',
                        })}
                      >
                        <Skeleton className="h-full w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <RowIdProvider rowId={row.id} key={row.id}>
                    <TableRow
                      data-state={row.id === currentRowId && 'selected'}
                      className={cn('group/row relative', onRowClick ? 'cursor-pointer' : '')}
                      onClick={() => onRowClick?.(row)}
                      onClickCapture={() => {
                        store.setCurrentRowId(row.id);
                      }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          style={{ width: `var(--col-${cell.column.id}-size)` }}
                          className={cn('relative p-0', {
                            'h-6': variant === 'compact',
                            'h-12': variant === 'roomy',
                            'h-9': variant === 'default',
                          })}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  </RowIdProvider>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={table.getAllColumns().length} className="h-6 text-center">
                    {isStoreLoading ? (
                      <WaveDots active />
                    ) : error ? (
                      <ErrorCard>{error}</ErrorCard>
                    ) : (
                      <EmptyState
                        title={emptyStateTitle}
                        description={emptyStateSubtitle}
                        icon="table"
                        style={{ height: Math.max(height - 50 - 16, 280) }}
                      />
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Container>
    </StoreProvider>
  );
}

export default memo(DataTable) as <T extends object>(props: Props<T>) => React.ReactElement;
