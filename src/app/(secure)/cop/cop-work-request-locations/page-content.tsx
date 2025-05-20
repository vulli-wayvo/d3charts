'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPWorkRequestLocationsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPWorkRequestLocationsTableColumns from './hooks/table-columns';
import { useCOPWorkRequestLocationsStore } from './hooks/use-store';

export default function COPWorkRequestLocationsPageContent() {
  const store = useCOPWorkRequestLocationsStore();
  const smartSearchColumns = useCOPWorkRequestLocationsSmartSearchColumns();
  const tableColumns = useCOPWorkRequestLocationsTableColumns(store);

  return (
    <PageShell title="Cop Work Request Locations" noPadding>
      <PageLayoutTemplate
        title="Cop Work Request Locations"
        subTitle="Manage Cop Work Request Locations"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-work-request-locations-page"
        itemId="cop-work-request-locations"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Work Request Locations"
      />
    </PageShell>
  );
}
