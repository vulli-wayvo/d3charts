'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPLocationsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPLocationsTableColumns from './hooks/table-columns';
import { useCOPLocationsStore } from './hooks/use-store';

export default function COPLocationsPageContent() {
  const store = useCOPLocationsStore();
  const smartSearchColumns = useCOPLocationsSmartSearchColumns();
  const tableColumns = useCOPLocationsTableColumns(store);

  return (
    <PageShell title="Cop Locations" noPadding>
      <PageLayoutTemplate
        title="Cop Locations"
        subTitle="Manage Cop Locations"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-locations-page"
        itemId="cop-locations"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Locations"
      />
    </PageShell>
  );
}
