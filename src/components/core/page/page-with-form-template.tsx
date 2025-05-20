/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useIsStoreBusy, useStoreRowCount } from '@/components/core/hooks/useStoreHooks';
import { Button } from '@/components/ui/button';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, Table } from '@tanstack/react-table';
import { PlusIcon, SaveAll, Trash } from 'lucide-react';
import { Suspense, useState, type ReactNode } from 'react';
import Suspended from '../common/Suspended';
import type { Column } from '../smart-search/types';
import ColumnsMenu from './columns-menu';
import { getErrorMessage } from '@/lib/core/common/error';
import { showError } from '../common/Notification';
import Filters from './filters';
import PageLayout from './PageLayout';
import DataTable from './table';
import useTable from './useTable';
import DataTablePagination from './data-table-pagination';
import { WaveDots } from '../common/WaveDots';
import type { NewRow } from '@/lib/core/common/ds/types/filter';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { EditRecordForm } from './edit-record-form';

type Props<T extends object> = {
  store: Store<T>;
  filterStartContent?: ReactNode;
  filterEndContent?: ReactNode;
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
  editFormProportion?: number;
};

export default function PageWithFormTemplate<T extends object>({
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
  editFormProportion = 50,
}: Props<T>) {
  const [isSaving, setIsSaving] = useState(false);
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
        editForm && (
          <div className="flex shrink-0 items-center gap-4">
            <Button
              variant="outline"
              onClick={async () => {
                await store?.createNew({ partialRecord: getDefaultRow?.() });
              }}
            >
              <PlusIcon className="h-4 w-4" />
              {addNewButtonText}
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              onClick={async () => {
                setIsSaving(true);
                try {
                  await store?.save();
                } catch (error) {
                  showError(`Unexpected error while saving data: ${getErrorMessage(error)}`);
                  console.error(error);
                } finally {
                  setIsSaving(false);
                }
              }}
            >
              <SaveAll className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save changes'}
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={async () => {
                try {
                  const id = store?.currentRowId();
                  if (id) {
                    if (store.isCurrentRowFromDB()) {
                      store?.deleteRow(id);
                      store?.save();
                    } else {
                      store?.deleteRow(id);
                    }
                  }
                } catch (error) {
                  showError(`Unexpected error while deleting data: ${getErrorMessage(error)}`);
                  console.error(error);
                }
              }}
            >
              <Trash className="h-4 w-4" />
              {'Delete record'}
            </Button>
          </div>
        )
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
        <ResizablePanelGroup direction="horizontal" className="flex-1 overflow-hidden">
          <ResizablePanel defaultSize={100 - editFormProportion} minSize={35} className="relative overflow-hidden">
            <MainSection table={table} hidePagination={hidePagination} store={store} editForm={editForm} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={editFormProportion} minSize={40} className="overflow-hidden">
            {editForm && (
              <EditRecordForm<T> title={title} store={store}>
                {editForm}
              </EditRecordForm>
            )}
          </ResizablePanel>
        </ResizablePanelGroup>
      }
    />
  );
}

function MainSection<T extends object>({
  table,
  hidePagination,
  store,
  editForm,
}: {
  table: Table<T>;
  hidePagination: boolean;
  store: Store<T>;
  editForm?: React.ReactNode;
}) {
  const onRowClick = () => {};

  return (
    <Suspense fallback={<Suspended name="MainSection" />}>
      <div className="flex h-full w-full flex-col">
        <div className="relative flex-1 rounded-md">
          <DataTable table={table} onRowClick={editForm ? onRowClick : undefined} store={store} />
        </div>
        {!hidePagination && <PaginationSection table={table} store={store} />}
      </div>
    </Suspense>
  );
}

export function PaginationSection<T extends object>({
  table,
  store,
}: {
  table: Table<T>;
  store: Store<T>;
}) {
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
