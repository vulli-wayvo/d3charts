'use client';

import { EditPopup } from '@/components/core/page/edit-popup';
import useTable from '@/components/core/page/useTable';
import { Card } from '@/components/ui/card';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
import { useState } from 'react';
import COPAffiliatesEditForm from './components/edit-form';
import { COPAffiliatesFilterBar } from './components/filter-bar';
import { COPAffiliatesTable } from './components/table';
import useCOPAffiliatesTableColumns from './hooks/table-columns';
import { useCOPAffiliateDetailsViewStore } from './hooks/use-store';

export default function COPAffiliatesTableWithSearch() {
  const store = useCOPAffiliateDetailsViewStore();
  const tableColumns = useCOPAffiliatesTableColumns(store);
  const table = useTable<COPAffiliateDetailsV>({
    store,
    tableColumns,
  });
  const [openEditPopup, setOpenEditPopup] = useState(false);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <COPAffiliatesFilterBar
        store={store}
        table={table}
        pageId="cop-affiliates-page"
        itemId="cop-affiliates"
        addNewClick={async () => {
          await store.createNew({
            partialRecord: {
              accountStatus: 'active',
            },
          });
          setOpenEditPopup(true);
        }}
      />
      <Card className="flex-1 overflow-hidden p-0">
        <COPAffiliatesTable
          store={store}
          table={table}
          onRowClick={() => {
            setOpenEditPopup(true);
          }}
        />
      </Card>
      <div className="flex shrink-0 items-center gap-4">
        {openEditPopup && (
          <EditPopup title="Add New Cop Affiliates" store={store} onClose={() => setOpenEditPopup(false)}>
            <COPAffiliatesEditForm store={store} />
          </EditPopup>
        )}
      </div>
    </div>
  );
}
