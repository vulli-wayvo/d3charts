/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Loader2 } from 'lucide-react';
import { memo, useState } from 'react';
import { useStoreRowCount } from '../hooks/useStoreHooks';
import { cn } from '@/lib/utils';

interface DataTablePaginationProps<T extends object> {
  table: Table<T>;
  pageSizeOptions?: number[];
  store: Store<T>;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 200];

function PaginationButton({
  onClick,
  disabled,
  label,
  icon,
}: {
  onClick: () => Promise<void>;
  disabled: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);

  return (
    <Button
      aria-label={label}
      variant="outline"
      className={cn('hidden size-8 p-0 lg:flex', (disabled || busy) && 'cursor-not-allowed')}
      onClick={async () => {
        try {
          setBusy(true);
          await onClick();
        } finally {
          setBusy(false);
        }
      }}
      disabled={disabled || busy}
      data-tip={label}
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : icon}
    </Button>
  );
}

function DataTablePagination<T extends object>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  store,
}: DataTablePaginationProps<T>) {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();
  const _rowCount = useStoreRowCount(store);
  const [_, forceUpdate] = useState(0);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex flex-col-reverse items-center justify-between gap-4 overflow-auto p-1 sm:flex-row sm:gap-8">
      <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8">
        {table.getPageCount() > 0 && (
          <>
            <div className="flex items-center space-x-2">
              <p className="whitespace-nowrap font-medium text-sm">Rows per page</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={async (value) => {
                  try {
                    setBusy(true);
                    table.setPageIndex(0);
                    table.setPageSize(Number(value));
                    if (store) {
                      await store.setLimit(Number(value));
                    }
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <SelectTrigger disabled={busy} className="h-8 w-[4.5rem]">
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <SelectValue placeholder={table.getState().pagination.pageSize} />
                  )}
                </SelectTrigger>
                <SelectContent side="top">
                  {pageSizeOptions.map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-center font-medium text-sm">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </div>
          </>
        )}
        <div className="flex items-center space-x-2">
          <PaginationButton
            onClick={async () => {
              table.setPageIndex(0);
              if (store) {
                await store.goToPage(0);
              }
              forceUpdate((prev) => prev + 1);
            }}
            disabled={busy || !table.getCanPreviousPage()}
            label="Go to first page"
            icon={<ChevronsLeft className="size-4" aria-hidden="true" />}
          />
          <PaginationButton
            label="Go to previous page"
            onClick={async () => {
              table.previousPage();
              if (store) {
                await store.goToPage(pageIndex - 1);
              }
              forceUpdate((prev) => prev + 1);
            }}
            disabled={busy || !table.getCanPreviousPage()}
            icon={<ChevronLeft className="size-4" aria-hidden="true" />}
          />
          <PaginationButton
            label="Go to next page"
            icon={<ChevronRight className="size-4" aria-hidden="true" />}
            onClick={async () => {
              table.nextPage();
              if (store) {
                await store.goToPage(pageIndex + 1);
              }
              forceUpdate((prev) => prev + 1);
            }}
            disabled={busy || !table.getCanNextPage()}
          />
          <PaginationButton
            label="Go to last page"
            onClick={async () => {
              table.setPageIndex(pageCount - 1);
              if (store) {
                await store.goToPage(pageCount - 1);
              }
              forceUpdate((prev) => prev + 1);
            }}
            disabled={busy || !table.getCanNextPage()}
            icon={<ChevronsRight className="size-4" aria-hidden="true" />}
          />
        </div>
      </div>
    </div>
  );
}

export default memo(DataTablePagination) as <T extends object>(props: DataTablePaginationProps<T>) => React.ReactNode;
