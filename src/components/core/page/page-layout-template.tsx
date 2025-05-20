/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useIsStoreBusy, useStoreRowCount } from '@/components/core/hooks/useStoreHooks';
import { Button } from '@/components/ui/button';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, Table } from '@tanstack/react-table';
import { PlusIcon } from 'lucide-react';
import { Suspense, useState, type ReactNode } from 'react';
import Suspended from '../common/Suspended';
import type { Column } from '../smart-search/types';
import ColumnsMenu from './columns-menu';
import { EditPopup } from './edit-popup';
import Filters from './filters';
import PageLayout from './PageLayout';
import DataTable from './table';
import useTable from './useTable';
import DataTablePagination from './data-table-pagination';
import { WaveDots } from '../common/WaveDots';
import type { NewRow } from '@/lib/core/common/ds/types/filter';

type Props<T extends object> = {
  store: Store<T>;
  filterStartContent?: ReactNode;
  filterEndContent?: ReactNode;
  toolbarContent?: ReactNode;
  hideColumnsMenu?: boolean;
  hideFilters?: boolean;
  hidePagination?: boolean;
  smartSearchColumns: Column<T>[];
  tableColumns: AccessorKeyColumnDef<T>[];
  pageId: string;
  itemId: string;
  title: string;
  subTitle: string;
  icon: ReactNode;
  editForm?: ReactNode;
  getDefaultRow?: () => NewRow<T>;
  addNewButtonText?: string;
};

export default function PageLayoutTemplate<T extends object>({
  store,
  filterStartContent,
  filterEndContent,
  hideColumnsMenu = false,
  hideFilters = false,
  hidePagination = false,
  smartSearchColumns,
  tableColumns,
  pageId,
  itemId,
  title,
  subTitle,
  icon,
  editForm,
  getDefaultRow,
  addNewButtonText = 'Add New',
  toolbarContent,
}: Props<T>) {
  const [open, setOpen] = useState(false);

  const table = useTable<T>({
    store,
    tableColumns,
  });

  return (
    <PageLayout
      title={title}
      subTitle={subTitle}
      icon={icon}
      toolbar={
        <>
          {toolbarContent}
          {editForm && (
            <div className="flex shrink-0 items-center gap-4">
              <Button
                variant="default"
                onClick={async () => {
                  await store?.createNew({ partialRecord: getDefaultRow?.() });
                  setOpen(true);
                }}
              >
                <PlusIcon className="h-4 w-4" />
                {addNewButtonText}
              </Button>
              {open && (
                <EditPopup title={title} store={store} onClose={() => setOpen(false)}>
                  {editForm}
                </EditPopup>
              )}
            </div>
          )}
        </>
      }
      filterSection={
        <div className="flex shrink-0 items-center gap-2">
          {filterStartContent}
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
          {filterEndContent}
        </div>
      }
      mainSection={
        <MainSection table={table} hidePagination={hidePagination} store={store} title={title} editForm={editForm} />
      }
    />
  );
}

function MainSection<T extends object>({
  table,
  hidePagination,
  store,
  title,
  editForm,
}: {
  table: Table<T>;
  hidePagination: boolean;
  store: Store<T>;
  title: string;
  editForm?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const onRowClick = () => {
    setOpen(true);
  };

  return (
    <Suspense fallback={<Suspended name="MainSection" />}>
      <div className="flex h-full w-full flex-col">
        <div className="relative flex-1 rounded-md">
          <DataTable table={table} onRowClick={editForm ? onRowClick : undefined} store={store} />
          {editForm && open && (
            <EditPopup<T> title={title} store={store} onClose={() => setOpen(false)}>
              {editForm}
            </EditPopup>
          )}
        </div>
        {!hidePagination && <PaginationSection table={table} store={store} />}
      </div>
    </Suspense>
  );
}

export function PaginationSection<T extends object>({ table, store }: { table: Table<T>; store: Store<T> }) {
  const rowCount = useStoreRowCount<T>(store);
  const isStoreBusy = useIsStoreBusy(store);

  return (
    <Suspense fallback={<Suspended name="PaginationSection" />}>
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
    </Suspense>
  );
}
