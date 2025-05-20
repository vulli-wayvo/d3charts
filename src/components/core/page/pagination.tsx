/* Copyright (c) 2024-present Wayvo Corp. */

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious } from '@/components/ui/pagination';
import type { Store } from '@/lib/core/common/types/Store';
import { cn } from '@/lib/utils';
import type { Table } from '@tanstack/react-table';
import { ChevronRight, ChevronsRight } from 'lucide-react';

function TablePagination<T extends object>({ table, store }: { table: Table<T>; store: Store<T> }) {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const pageCount = table.getPageCount();

  return (
    <Pagination>
      <PaginationContent className="gap-4">
        <PaginationItem>
          <PaginationPrevious
            className={cn({
              'pointer-events-none opacity-50': !table.getCanPreviousPage(),
            })}
            onClick={() => {
              table.previousPage();
              if (store) {
                store.goToPage(pageIndex - 1);
              }
            }}
          />
        </PaginationItem>
        <PaginationItem>
          <Input
            type="number"
            value={pageIndex + 1}
            className="w-16"
            disabled={pageCount <= 1}
            onChange={(e) => {
              const pageIndex = Number(e.target.value) - 1;
              if (pageIndex < 0 || pageIndex >= pageCount) {
                return;
              }
              table.setPageIndex(pageIndex);
              if (store) {
                store.goToPage(pageIndex);
              }
            }}
          />
        </PaginationItem>
        <PaginationItem>
          <span className="text-muted-foreground text-sm">of {pageCount} pages</span>
        </PaginationItem>
        <PaginationItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">{pageSize}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup
                value={pageSize.toString()}
                onValueChange={(value) => {
                  table.setPageIndex(0);
                  table.setPageSize(Number(value));
                  if (store) {
                    store.setLimit(Number(value));
                  }
                }}
              >
                {[10, 20, 50, 100].map((size) => (
                  <DropdownMenuRadioItem key={size} value={size.toString()}>
                    {size}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </PaginationItem>
        <PaginationItem>
          <Button
            aria-label="Go to next page"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={() => {
              table.nextPage();
              if (store) {
                store.goToPage(pageIndex + 1);
              }
            }}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </PaginationItem>
        <PaginationItem>
          <Button
            aria-label="Go to last page"
            variant="outline"
            size="icon"
            className="hidden size-8 lg:flex"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="size-4" aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default TablePagination;
