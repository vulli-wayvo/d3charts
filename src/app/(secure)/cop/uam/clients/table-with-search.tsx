'use client';

import { EditPopup } from '@/components/core/page/edit-popup';
import useTable from '@/components/core/page/useTable';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import { useState } from 'react';
import COPClientsEditForm from './components/edit-form';
import { COPClientsFilterBar } from './components/filter-bar';
import { COPClientsTable } from './components/table';
import useCOPClientsTableColumns from './hooks/table-columns';
import { useCOPClientsStore } from './hooks/use-store';
import { Card } from '@/components/ui/card';

export default function COPClientsTableWithSearch() {
  const store = useCOPClientsStore();
  const tableColumns = useCOPClientsTableColumns(store);
  const table = useTable<COPClients>({
    store,
    tableColumns,
  });
  const [openEditPopup, setOpenEditPopup] = useState(false);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <COPClientsFilterBar store={store} table={table} pageId="cop-clients-page" itemId="cop-clients" />
      <Card className="flex-1 overflow-hidden p-0">
        <COPClientsTable
          store={store}
          table={table}
          onRowClick={() => {
            setOpenEditPopup(true);
          }}
        />
      </Card>
      <div className="flex shrink-0 items-center gap-4">
        {openEditPopup && (
          <EditPopup title="Add New Cop Clients" store={store} onClose={() => setOpenEditPopup(false)}>
            <COPClientsEditForm store={store} />
          </EditPopup>
        )}
      </div>
    </div>
  );
}
