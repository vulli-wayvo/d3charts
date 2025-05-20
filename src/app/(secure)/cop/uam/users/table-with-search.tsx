'use client';

import { EditPopup } from '@/components/core/page/edit-popup';
import useTable from '@/components/core/page/useTable';
import { useState } from 'react';
import COPUsersEditForm from './components/edit-form';
import { COPUsersFilterBar } from './components/filter-bar';
import { COPUsersTable } from './components/table';
import useCOPUsersTableColumns from './hooks/table-columns';
import { useCOPUserDetailsViewStore, useCOPUsersStore } from './hooks/use-store';
import { Card } from '@/components/ui/card';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';

export default function COPUsersTableWithSearch() {
  const store = useCOPUserDetailsViewStore();
  const userStore = useCOPUsersStore();
  const tableColumns = useCOPUsersTableColumns(store);
  const table = useTable<COPMetroOneUserDetailsV>({
    store,
    tableColumns,
  });
  const [openEditPopup, setOpenEditPopup] = useState(false);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <COPUsersFilterBar store={store} table={table} pageId="cop-users-page" itemId="cop-users" />
      <Card className="flex-1 overflow-hidden p-0">
        <COPUsersTable store={store} table={table} onRowClick={() => setOpenEditPopup(true)} />
      </Card>
      <div className="flex shrink-0 items-center gap-4">
        {openEditPopup && (
          <EditPopup title="Add New Cop Users" store={userStore} onClose={() => setOpenEditPopup(false)}>
            <COPUsersEditForm store={store} userStore={userStore} />
          </EditPopup>
        )}
      </div>
    </div>
  );
}
